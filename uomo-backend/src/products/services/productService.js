const Product = require("../../models/productModel");
const Variant = require("../../models/variantModel");
const Order = require("../../models/orderModel");
const { uploadImage, deleteImageByUrl } = require("../../utils/cloudinary");

const uploadImageCollection = async (images = [], folder = "products") => {
  if (!Array.isArray(images)) return [];
  return Promise.all(images.map((image) => uploadImage(image, folder)));
};

const deleteCloudinaryImages = async (existingImages = [], nextImages = []) => {
  if (!Array.isArray(existingImages)) return;
  const nextSet = new Set((nextImages || []).filter(Boolean));
  await Promise.all(
    existingImages
      .filter((image) => image && !nextSet.has(image))
      .map((image) => deleteImageByUrl(image)),
  );
};

const listProducts = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("variants")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getProductById = async (id) =>
  Product.findById(id).populate("variants").lean();

const getProductBySlug = async (slug) =>
  Product.findOne({ slug }).populate("variants").lean();

const createProduct = async (payload) => {
  if (payload.name && !payload.slug) {
    payload.slug = payload.name
      .toString()
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  if (payload.images) {
    payload.images = await uploadImageCollection(payload.images, "products");
  }

  return Product.create(payload);
};

const updateProduct = async (id, payload) => {
  const existing = await Product.findById(id).lean();
  if (!existing) return null;

  if (payload.name && !payload.slug) {
    payload.slug = payload.name
      .toString()
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  if (payload.images) {
    await deleteCloudinaryImages(existing.images || [], payload.images);
    payload.images = await uploadImageCollection(payload.images, "products");
  }

  return Product.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();
};

const deleteProduct = async (id) => {
  const existing = await Product.findById(id).lean();
  if (!existing) return null;

  if (existing.images) {
    await Promise.all(existing.images.map((img) => deleteImageByUrl(img)));
  }

  // delete related variants images
  const variants = await Variant.find({ product: id }).lean();
  await Promise.all(
    variants.map(async (variant) => {
      if (variant.images) {
        await Promise.all(variant.images.map((img) => deleteImageByUrl(img)));
      }
    }),
  );

  await Variant.deleteMany({ product: id });

  return Product.findByIdAndDelete(id);
};

const getProductsByMerchant = async (merchantId, filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const query = { merchant: merchantId, ...filter };

  const [items, total] = await Promise.all([
    Product.find(query)
      .populate("variants")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(query),
  ]);

  return { items, total, page, limit };
};

const getProductByIdAndMerchant = async (id, merchantId) =>
  Product.findOne({ _id: id, merchant: merchantId }).lean();

const updateProductByMerchant = async (id, merchantId, payload) => {
  const existing = await Product.findOne({
    _id: id,
    merchant: merchantId,
  }).lean();
  if (!existing) return null;

  if (payload.images) {
    await deleteCloudinaryImages(existing.images || [], payload.images);
    payload.images = await uploadImageCollection(payload.images, "products");
  }

  return Product.findOneAndUpdate({ _id: id, merchant: merchantId }, payload, {
    new: true,
    runValidators: true,
  }).lean();
};

const deleteProductByMerchant = async (id, merchantId) => {
  const product = await Product.findOne({
    _id: id,
    merchant: merchantId,
  }).lean();
  if (!product) return null;

  if (product.images) {
    await Promise.all(product.images.map((img) => deleteImageByUrl(img)));
  }

  const variants = await Variant.find({ product: id }).lean();
  await Promise.all(
    variants.map(async (variant) => {
      if (variant.images) {
        await Promise.all(variant.images.map((img) => deleteImageByUrl(img)));
      }
    }),
  );

  await Variant.deleteMany({ product: id });

  return Product.findOneAndDelete({ _id: id, merchant: merchantId });
};

const setProductSpecs = async (productId, specs) =>
  Product.findByIdAndUpdate(
    productId,
    { specs },
    { new: true, runValidators: true },
  ).lean();

const getVariantsByProduct = async (productId, filter = {}) =>
  Variant.find({ product: productId, ...filter }).lean();

const getVariantById = async (variantId) => Variant.findById(variantId).lean();

const getTopSellingProducts = async (limit = 10) => {
  const results = await Order.aggregate([
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        totalSold: { $sum: "$items.quantity" },
      },
    },
    { $sort: { totalSold: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: "$product" },
    {
      $project: {
        _id: "$product._id",
        name: "$product.name",
        price: "$product.price",
        images: "$product.images",
        category: "$product.category",
        merchant: "$product.merchant",
        totalSold: 1,
        createdAt: "$product.createdAt",
      },
    },
  ]).exec();

  return results;
};

const getLatestProducts = async (limit = 10) =>
  Product.find({}).sort({ createdAt: -1 }).limit(limit).lean();

const addVariant = async (productId, variantData) => {
  const product = await Product.findById(productId);
  if (!product) return null;

  if (variantData.images) {
    variantData.images = await uploadImageCollection(
      variantData.images,
      "variants",
    );
  }

  const variant = await Variant.create({ product: productId, ...variantData });
  product.variants.push(variant._id);
  await product.save();

  return variant;
};

const updateVariant = async (variantId, variantData) => {
  const existing = await Variant.findById(variantId).lean();
  if (!existing) return null;

  if (variantData.images) {
    await deleteCloudinaryImages(existing.images || [], variantData.images);
    variantData.images = await uploadImageCollection(
      variantData.images,
      "variants",
    );
  }

  return Variant.findByIdAndUpdate(variantId, variantData, {
    new: true,
    runValidators: true,
  }).lean();
};

const removeVariant = async (productId, variantId) => {
  const variant = await Variant.findOneAndDelete({
    _id: variantId,
    product: productId,
  });
  if (!variant) return null;

  if (variant.images) {
    await Promise.all(variant.images.map((img) => deleteImageByUrl(img)));
  }

  await Product.findByIdAndUpdate(productId, {
    $pull: { variants: variantId },
  });

  return variant;
};

module.exports = {
  listProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByMerchant,
  getProductByIdAndMerchant,
  updateProductByMerchant,
  deleteProductByMerchant,
  getTopSellingProducts,
  getLatestProducts,
  addVariant,
  updateVariant,
  removeVariant,
  setProductSpecs,
  getVariantsByProduct,
  getVariantById,
};
