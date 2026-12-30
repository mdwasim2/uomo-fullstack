const mongoose = require("mongoose");
const Product = require("../../models/productModel");
const Variant = require("../../models/variantModel");
const Brand = require("../../models/brandModel");
const Category = require("../../models/categoryModel");
const Media = require("../../models/mediaModel");
const Order = require("../../models/orderModel");
const LimitedEdition = require("../../models/limitedEditionModel");
const httpError = require("../../utils/httpError");
const { cleanHtml } = require("../../utils/html");
const { contains, uniqueSlug, slugify } = require("../../utils/query");
const { hasPermission } = require("../../utils/permissions");
const { uploadImage, deleteImageByUrl } = require("../../utils/cloudinary");
const stockService = require("../../inventory/services/stockService");
const { notify } = require("../../notifications/services/notificationService");

const CARD_FIELDS =
  "name slug price compareAtPrice images category subcategory brand stock trackInventory variants rating reviewCount createdAt isFeatured tags";

const canSeeCost = (user) => hasPermission(user, "products.cost");
const isMerchant = (user) => user.role === "merchant";

const uploadAll = (images = []) =>
  Promise.all(images.map((image) => uploadImage(image, "products")));

const removeUnusedImages = (before = [], after = []) =>
  Promise.all(
    before.filter((image) => !after.includes(image)).map(deleteImageByUrl),
  );

/* ------------------------------ Storefront ------------------------------ */

const listPublicProducts = async (query, { page, limit, skip, sort }) => {
  const filter = Product.publicFilter();
  if (query.category) filter.category = query.category;
  if (query.subcategory) filter.subcategory = query.subcategory;
  if (query.brand) filter.brand = query.brand;
  if (query.slug) filter.slug = query.slug;
  if (query.search) filter.name = contains(query.search);
  if (query.featured === "true") filter.isFeatured = true;
  if (query.wish === "true") filter.isWish = true;
  if (query.sale === "true") {
    filter.$expr = { $gt: ["$compareAtPrice", "$price"] };
  }
  const price = {};
  if (Number(query.minPrice) > 0) price.$gte = Number(query.minPrice);
  if (Number(query.maxPrice) > 0) price.$lte = Number(query.maxPrice);
  if (Object.keys(price).length) filter.price = price;

  // Color and size live on the Variant collection
  if (query.size || query.color) {
    filter._id = {
      $in: await Variant.distinct("product", {
        isActive: { $ne: false },
        ...(query.size ? { size: query.size } : {}),
        ...(query.color ? { color: query.color } : {}),
      }),
    };
  }

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate({ path: "variants", match: { isActive: { $ne: false } } })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

const findPublicProduct = async (match) => {
  const product = await Product.findOne({ ...match, ...Product.publicFilter() })
    .populate({ path: "variants", match: { isActive: { $ne: false } } })
    .lean();
  if (!product) throw httpError(404, "Product not found");

  const cards = (filter, limit) =>
    Product.find({ ...Product.publicFilter(), ...filter })
      .select(CARD_FIELDS)
      .populate({ path: "variants", match: { isActive: { $ne: false } } })
      .limit(limit)
      .lean();
  // Hand-picked products, or others from the same category
  let related = product.relatedProducts?.length
    ? await cards({ _id: { $in: product.relatedProducts } }, 12)
    : [];
  if (!related.length && product.category) {
    related = await cards(
      { category: product.category, _id: { $ne: product._id } },
      8,
    );
  }
  return { ...product, relatedProducts: related };
};

const getTopSellingProducts = async (limit = 10) => {
  const sold = await Order.aggregate([
    { $match: { status: { $nin: ["cancelled", "returned"] } } },
    { $unwind: "$items" },
    {
      $group: { _id: "$items.product", totalSold: { $sum: "$items.quantity" } },
    },
    { $sort: { totalSold: -1, _id: 1 } },
    { $limit: limit * 2 },
  ]);
  const products = await Product.find({
    _id: { $in: sold.map((item) => item._id) },
    ...Product.publicFilter(),
  })
    .select(CARD_FIELDS)
    .populate("variants")
    .lean();
  const byId = new Map(products.map((item) => [String(item._id), item]));
  return sold
    .filter((item) => byId.has(String(item._id)))
    .slice(0, limit)
    .map((item) => ({
      ...byId.get(String(item._id)),
      totalSold: item.totalSold,
    }));
};

const getLatestProducts = (limit = 10) =>
  Product.find(Product.publicFilter())
    .select(CARD_FIELDS)
    .populate("variants")
    .sort("-createdAt")
    .limit(limit)
    .lean();

/* ------------------------------ Dashboard ------------------------------- */

const STATUS_FILTERS = {
  published: { status: { $ne: "draft" }, isActive: { $ne: false } },
  draft: { status: "draft", isActive: { $ne: false } },
  pending: { isActive: false },
};

const ownedBy = (user) => (isMerchant(user) ? { merchant: user.id } : {});

const buildAdminFilter = (query, user) => {
  const filter = { ...ownedBy(user), ...(STATUS_FILTERS[query.status] || {}) };
  if (query.category) filter.category = query.category;
  if (query.brand) filter.brand = query.brand;
  if (query.featured === "true") filter.isFeatured = true;
  if (query.search) {
    filter.$or = ["name", "sku", "barcode", "brand"].map((field) => ({
      [field]: contains(query.search),
    }));
  }
  return filter;
};

const listAdminProducts = async (query, { page, limit, skip, sort }, user) => {
  const filter = buildAdminFilter(query, user);
  const owner = ownedBy(user);
  const [items, total, all, published, draft, pending] = await Promise.all([
    Product.find(filter)
      .select(canSeeCost(user) ? "+costPrice" : "")
      .populate("variants")
      .populate("merchant", "name businessName")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
    Product.countDocuments(owner),
    ...["published", "draft", "pending"].map((key) =>
      Product.countDocuments({ ...owner, ...STATUS_FILTERS[key] }),
    ),
  ]);
  return {
    items,
    total,
    page,
    limit,
    counts: { all, published, draft, pending },
  };
};

const getAdminProduct = async (id, user) => {
  const product = await Product.findOne({ _id: id, ...ownedBy(user) })
    .select(canSeeCost(user) ? "+costPrice" : "")
    .populate("variants")
    .populate("relatedProducts", "name images price")
    .lean();
  if (!product) throw httpError(404, "Product not found");
  return product;
};

/** Accept a brand id or name; store the name, as the storefront filters by it. */
const resolveBrand = async (value) => {
  if (!value) return "";
  const brand = await Brand.findOne(
    mongoose.isValidObjectId(value) ? { _id: value } : { name: value },
  ).lean();
  if (!brand || brand.status !== "approved") {
    throw httpError(400, "Choose an approved brand");
  }
  return brand.name;
};

/** Drop what the user may not set, and clean what they may. */
const prepare = async (payload, user, existing) => {
  const data = { ...payload };
  delete data.variants;
  if (!canSeeCost(user)) delete data.costPrice;
  if (isMerchant(user)) {
    delete data.isActive;
    delete data.isFeatured;
  }

  if (data.description !== undefined) {
    data.description = cleanHtml(data.description);
  }
  if (data.brand !== undefined && data.brand !== existing?.brand) {
    data.brand = await resolveBrand(data.brand);
  }

  const price = data.price ?? existing?.price;
  if (data.compareAtPrice && data.compareAtPrice <= price) {
    throw httpError(400, "The sale price must be lower than the regular price");
  }

  if (data.slug !== undefined || !existing) {
    const wanted = data.slug || data.name;
    if (existing && slugify(wanted) === existing.slug)
      data.slug = existing.slug;
    else data.slug = await uniqueSlug(Product, wanted, existing?._id);
  }
  if (data.images) data.images = await uploadAll(data.images);
  return data;
};

const assertDistinctVariants = (variants) => {
  const seen = new Set();
  variants.forEach(({ color, size }) => {
    if (!color && !size) {
      throw httpError(400, "Every variant needs a color or a size");
    }
    const key = `${color || ""}|${size || ""}`.toLowerCase();
    if (seen.has(key)) {
      throw httpError(
        400,
        `The variant ${[color, size].filter(Boolean).join(" / ")} is listed twice`,
      );
    }
    seen.add(key);
  });
};

/** Log a stock change made in the product form as a correction. */
const setStock = async ({ productId, variantId, from, to, userId }) => {
  if (to === undefined || to === from) return;
  await stockService.applyChange({
    productId,
    variantId,
    change: to - from,
    reason: "correction",
    note: "Edited on the product page",
    userId,
  });
};

/** Make the product's variants match the submitted list, keeping their ids. */
const syncVariants = async (product, variants, user) => {
  assertDistinctVariants(variants);
  const existing = await Variant.find({ product: product._id }).lean();
  const byId = new Map(existing.map((item) => [String(item._id), item]));
  const ids = [];

  for (const { _id, stock, ...fields } of variants) {
    const current = _id ? byId.get(String(_id)) : null;
    if (fields.images) fields.images = await uploadAll(fields.images);
    if (current) {
      await Variant.updateOne({ _id: current._id }, fields, {
        runValidators: true,
      });
      await setStock({
        productId: product._id,
        variantId: current._id,
        from: current.stock,
        to: stock,
        userId: user.id,
      });
      if (fields.images)
        await removeUnusedImages(current.images, fields.images);
      byId.delete(String(_id));
      ids.push(current._id);
    } else {
      const created = await Variant.create({
        ...fields,
        stock: stock || 0,
        product: product._id,
      });
      ids.push(created._id);
    }
  }

  const removed = [...byId.values()];
  await Variant.deleteMany({ _id: { $in: removed.map((item) => item._id) } });
  await Product.updateOne({ _id: product._id }, { variants: ids });
  await Promise.all(removed.map((item) => removeUnusedImages(item.images)));
};

const createProduct = async (payload, user) => {
  if (payload.variants) assertDistinctVariants(payload.variants);
  const data = await prepare(payload, user);
  const product = await Product.create({
    ...data,
    merchant: user.id,
    ...(isMerchant(user) ? { isActive: false } : {}),
  });
  if (payload.variants?.length) {
    await syncVariants(product, payload.variants, user);
  }
  if (isMerchant(user)) {
    await notify({
      type: "merchant",
      title: `${product.name} is waiting for approval`,
      body: `Added by ${user.name}`,
      link: `/products/${product._id}`,
      permission: "products.manage",
    });
  }
  return getAdminProduct(product._id, user);
};

const updateProduct = async (id, payload, user) => {
  const existing = await Product.findOne({ _id: id, ...ownedBy(user) }).lean();
  if (!existing) throw httpError(404, "Product not found");

  const { stock, ...data } = await prepare(payload, user, existing);
  if (payload.variants) assertDistinctVariants(payload.variants);

  await Product.updateOne({ _id: id }, data, { runValidators: true });
  await setStock({
    productId: existing._id,
    from: existing.stock,
    to: stock,
    userId: user.id,
  });
  if (payload.variants) await syncVariants(existing, payload.variants, user);
  if (data.images) await removeUnusedImages(existing.images, data.images);
  return getAdminProduct(id, user);
};

const duplicateProduct = async (id, user) => {
  const source = await Product.findOne({ _id: id, ...ownedBy(user) })
    .select("+costPrice")
    .populate("variants")
    .lean();
  if (!source) throw httpError(404, "Product not found");

  // Both products now use the same files, so the library has to own them:
  // otherwise deleting one product would break the other's pictures
  const images = [
    ...source.images,
    ...source.variants.flatMap((variant) => variant.images || []),
  ];
  await Promise.all(
    [...new Set(images)].map((url) =>
      Media.updateOne(
        { url },
        { $setOnInsert: { url, filename: source.name, folder: "products" } },
        { upsert: true },
      ),
    ),
  );

  // Everything that identifies one product stays behind
  const rest = { ...source };
  [
    "_id",
    "__v",
    "createdAt",
    "updatedAt",
    "slug",
    "sku",
    "barcode",
    "rating",
    "reviewCount",
  ].forEach((key) => delete rest[key]);
  const copy = await Product.create({
    ...rest,
    name: `${source.name} (copy)`,
    slug: await uniqueSlug(Product, `${source.name} copy`),
    status: "draft",
    isFeatured: false,
    stock: 0,
    variants: [],
  });
  const created = await Variant.insertMany(
    source.variants.map(
      ({ color, size, price, images: variantImages, attributes }) => ({
        color,
        size,
        price,
        images: variantImages,
        attributes,
        stock: 0,
        product: copy._id,
      }),
    ),
  );
  await Product.updateOne(
    { _id: copy._id },
    { variants: created.map((item) => item._id) },
  );
  return getAdminProduct(copy._id, user);
};

const deleteProduct = async (id, user) => {
  const product = await Product.findOne({ _id: id, ...ownedBy(user) }).lean();
  if (!product) throw httpError(404, "Product not found");
  const variants = await Variant.find({ product: id }).lean();

  await Product.deleteOne({ _id: id });
  await Promise.all([
    Variant.deleteMany({ product: id }),
    LimitedEdition.deleteMany({ product: id }),
    Product.updateMany(
      { relatedProducts: id },
      { $pull: { relatedProducts: id } },
    ),
  ]);
  await removeUnusedImages([
    ...product.images,
    ...variants.flatMap((item) => item.images || []),
  ]);
};

const BULK_CHANGES = {
  publish: { status: "published" },
  draft: { status: "draft" },
  feature: { isFeatured: true },
  unfeature: { isFeatured: false },
  approve: { isActive: true },
};

const bulkUpdate = async ({ ids, action, category }, user) => {
  if (action === "delete") {
    for (const id of ids) await deleteProduct(id, user);
    return ids.length;
  }
  if (isMerchant(user) && !["publish", "draft", "category"].includes(action)) {
    throw httpError(403, "Your role does not allow this");
  }
  const change =
    action === "category"
      ? { category, subcategory: "" }
      : BULK_CHANGES[action];
  if (action === "category" && !(await Category.exists({ title: category }))) {
    throw httpError(400, "Choose an existing category");
  }
  const { matchedCount } = await Product.updateMany(
    { _id: { $in: ids }, ...ownedBy(user) },
    change,
  );
  return matchedCount;
};

module.exports = {
  listPublicProducts,
  findPublicProduct,
  getTopSellingProducts,
  getLatestProducts,
  listAdminProducts,
  buildAdminFilter,
  getAdminProduct,
  createProduct,
  updateProduct,
  duplicateProduct,
  deleteProduct,
  bulkUpdate,
  canSeeCost,
};
