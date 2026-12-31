const Subcategory = require("../../models/subcategoryModel");
const Category = require("../../models/categoryModel");
const Product = require("../../models/productModel");
const httpError = require("../../utils/httpError");
const { slugify, uniqueSlug } = require("../../utils/query");
const { uploadImage, deleteImageByUrl } = require("../../utils/cloudinary");

/**
 * Categories saved before they had addresses get one from their name. A name
 * without Latin letters has none to offer, so the id stands in.
 */
const withSlug = (category) =>
  category && {
    ...category,
    slug: category.slug || slugify(category.title) || String(category._id),
  };

/** A typed address must be free; one made from the name may get a number. */
const resolveSlug = async (payload, existing) => {
  const typed = slugify(payload.slug);
  if (payload.slug && !typed) {
    throw httpError(400, "Enter an address using letters or numbers");
  }
  if (typed) {
    const clash = await Category.exists({
      slug: typed,
      _id: { $ne: existing?._id },
    });
    if (clash) throw httpError(409, `Another category already uses ${typed}`);
    return typed;
  }
  if (existing?.slug) return existing.slug;
  const base = slugify(payload.title || existing?.title) || "category";
  return uniqueSlug(Category, base, existing?._id);
};

const normalizeSlotPosition = (value) => {
  if (value === undefined || value === null || value === "") return undefined;

  const parsedValue = Number(value);
  if (!Number.isInteger(parsedValue) || parsedValue < 1 || parsedValue > 4) {
    const error = new Error("slotPosition must be an integer between 1 and 4");
    error.statusCode = 400;
    throw error;
  }

  return parsedValue;
};

const assertSlotPositionAvailable = async (slotPosition, excludeId) => {
  if (slotPosition === undefined) return;

  const filter = { slotPosition };
  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  const existing = await Category.findOne(filter).lean();
  if (existing) {
    const error = new Error(
      `Slot position ${slotPosition} is already assigned to another category`,
    );
    error.statusCode = 400;
    throw error;
  }
};

const listCategories = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Category.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Category.countDocuments(filter),
  ]);

  return { items: items.map(withSlug), total, page, limit };
};

const getCategoryById = async (id) =>
  withSlug(await Category.findById(id).lean());

/** The answer carries the current address, so an old one can redirect. */
const getCategoryBySlug = async (value) => {
  const slug = String(value).toLowerCase();
  const isActive = true;
  const category =
    (await Category.findOne({ slug, isActive }).lean()) ||
    (await Category.findOne({ previousSlugs: slug, isActive }).lean()) ||
    (await Category.find({ slug: null, isActive }).lean()).find(
      (item) => withSlug(item).slug === slug,
    );
  if (!category) throw httpError(404, "Category not found");
  return withSlug(category);
};

const createCategory = async (payload) => {
  const data = { ...payload };
  delete data.previousSlugs;
  data.slug = await resolveSlug(payload);

  data.slotPosition = normalizeSlotPosition(data.slotPosition);
  await assertSlotPositionAvailable(data.slotPosition);

  if (payload.image) {
    data.image = await uploadImage(payload.image, "categories");
  }

  if (data.slotPosition === undefined) {
    delete data.slotPosition;
  }

  return Category.create(data);
};

const updateCategory = async (id, payload) => {
  const data = { ...payload };
  const existing = await Category.findById(id).lean();
  if (!existing) return null;
  delete data.previousSlugs;
  data.slug = await resolveSlug(payload, existing);
  const oldSlug = withSlug(existing).slug;
  if (data.slug !== oldSlug) data.$addToSet = { previousSlugs: oldSlug };

  data.slotPosition = normalizeSlotPosition(data.slotPosition);
  await assertSlotPositionAvailable(data.slotPosition, id);

  if (payload.image && existing.image && existing.image !== payload.image) {
    await deleteImageByUrl(existing.image);
  }

  if (payload.image) {
    data.image = await uploadImage(payload.image, "categories");
  }

  if (data.slotPosition === undefined) {
    delete data.slotPosition;
  }

  const updated = await Category.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
  // Products store the title, so a rename has to follow through
  if (updated.title !== existing.title) {
    await Product.updateMany(
      { category: existing.title },
      { category: updated.title },
    );
  }
  return withSlug(updated);
};

const deleteCategory = async (id) => {
  const existing = await Category.findById(id);
  if (!existing) return null;

  const inUse = await Product.countDocuments({ category: existing.title });
  if (inUse) {
    throw httpError(
      409,
      `${inUse} ${inUse === 1 ? "product uses" : "products use"} this category. Move them first.`,
    );
  }

  if (await Subcategory.exists({ category: id })) {
    throw httpError(409, "Delete this category's subcategories first");
  }

  if (existing.image) {
    await deleteImageByUrl(existing.image);
  }

  return Category.findByIdAndDelete(id);
};

/** Save the order set in the dashboard; it replaces the older slot numbers. */
const reorderCategories = async (ids) =>
  Category.bulkWrite(
    ids.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { displayOrder: index }, $unset: { slotPosition: 1 } },
      },
    })),
  );

module.exports = {
  withSlug,
  reorderCategories,
  listCategories,
  getCategoryById,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
