const Subcategory = require("../../models/subcategoryModel");
const { uploadImage, deleteImageByUrl } = require("../../utils/cloudinary");

const listSubcategories = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Subcategory.find(filter)
      .populate("category", "title")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Subcategory.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getSubcategoryById = async (id) =>
  Subcategory.findById(id).populate("category", "title").lean();

const createSubcategory = async (payload) => {
  if (payload.image) {
    payload.image = await uploadImage(payload.image, "subcategories");
  }

  return Subcategory.create(payload);
};

const updateSubcategory = async (id, payload) => {
  const existing = await Subcategory.findById(id).lean();
  if (!existing) return null;

  if (payload.image && existing.image && existing.image !== payload.image) {
    await deleteImageByUrl(existing.image);
  }

  if (payload.image) {
    payload.image = await uploadImage(payload.image, "subcategories");
  }

  return Subcategory.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();
};

const deleteSubcategory = async (id) => {
  const existing = await Subcategory.findById(id);
  if (!existing) return null;

  if (existing.image) {
    await deleteImageByUrl(existing.image);
  }

  return Subcategory.findByIdAndDelete(id);
};

const getSubcategoriesByCategory = async (
  categoryId,
  filter = {},
  options = {},
) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const query = { category: categoryId, ...filter };

  const [items, total] = await Promise.all([
    Subcategory.find(query).sort(sort).skip(skip).limit(limit).lean(),
    Subcategory.countDocuments(query),
  ]);

  return { items, total, page, limit };
};

module.exports = {
  listSubcategories,
  getSubcategoryById,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
  getSubcategoriesByCategory,
};
