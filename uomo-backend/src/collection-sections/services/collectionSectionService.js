const CollectionSection = require("../../models/collectionSectionModel");
const Product = require("../../models/productModel");

const createSlug = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const parseBoolean = (value, fallback = false) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value === "true") return true;
    if (value === "false") return false;
  }

  return fallback;
};

const parseProductIds = (value) => {
  if (Array.isArray(value)) {
    return [
      ...new Set(
        value
          .map(String)
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    ];
  }

  if (typeof value !== "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return [
        ...new Set(
          parsed
            .map(String)
            .map((item) => item.trim())
            .filter(Boolean),
        ),
      ];
    }
  } catch (_error) {
    return [
      ...new Set(
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    ];
  }

  return [];
};

const validateProductIds = async (productIds) => {
  if (!productIds.length) {
    const error = new Error("Please select at least one product");
    error.statusCode = 400;
    throw error;
  }

  const count = await Product.countDocuments({
    _id: { $in: productIds },
  });

  if (count !== productIds.length) {
    const error = new Error("One or more selected products were not found");
    error.statusCode = 400;
    throw error;
  }
};

const buildPayload = async (payload, { isUpdate = false } = {}) => {
  const data = { ...payload };

  if (payload.title) {
    data.title = String(payload.title).trim();
  }

  if (!isUpdate || payload.slug || payload.title) {
    data.slug = createSlug(payload.slug || payload.title || "");
  }

  if (!data.slug) {
    const error = new Error("Collection section title is required");
    error.statusCode = 400;
    throw error;
  }

  if (payload.description !== undefined) {
    data.description = String(payload.description || "").trim();
  }

  if (payload.displayOrder !== undefined) {
    const displayOrder = Number(payload.displayOrder);
    data.displayOrder = Number.isFinite(displayOrder) ? displayOrder : 0;
  }

  if (payload.isHot !== undefined) {
    data.isHot = parseBoolean(payload.isHot, false);
  }

  if (payload.isActive !== undefined) {
    data.isActive = parseBoolean(payload.isActive, true);
  }

  if (payload.productIds !== undefined) {
    const productIds = parseProductIds(payload.productIds);
    await validateProductIds(productIds);
    data.productIds = productIds;
  }

  return data;
};

const listCollectionSections = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "displayOrder" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    CollectionSection.find(filter)
      .populate({
        path: "productIds",
        populate: { path: "variants" },
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    CollectionSection.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getCollectionSectionById = async (id) =>
  CollectionSection.findById(id)
    .populate({
      path: "productIds",
      populate: { path: "variants" },
    })
    .lean();

const createCollectionSection = async (payload) => {
  const data = await buildPayload(payload);
  return CollectionSection.create(data);
};

const updateCollectionSection = async (id, payload) => {
  const existing = await CollectionSection.findById(id).lean();
  if (!existing) return null;

  const data = await buildPayload(payload, { isUpdate: true });

  return CollectionSection.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate({
      path: "productIds",
      populate: { path: "variants" },
    })
    .lean();
};

const deleteCollectionSection = async (id) =>
  CollectionSection.findByIdAndDelete(id);

module.exports = {
  listCollectionSections,
  getCollectionSectionById,
  createCollectionSection,
  updateCollectionSection,
  deleteCollectionSection,
};
