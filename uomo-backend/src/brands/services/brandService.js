const Brand = require("../../models/brandModel");
const Product = require("../../models/productModel");
const httpError = require("../../utils/httpError");

const listBrands = async (filter = {}, options = {}) => {
  const { page = 1, limit = 50, sort = "name" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Brand.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Brand.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getBrandById = async (id) => Brand.findById(id).lean();

const getBrandByName = async (name) => Brand.findOne({ name }).lean();

const createBrand = async (payload) => Brand.create(payload);

const updateBrand = async (id, payload) => {
  const existing = await getBrandById(id);
  const updated = await Brand.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
  // Products store the name, so a rename has to follow through
  if (updated && existing.name !== updated.name) {
    await Product.updateMany({ brand: existing.name }, { brand: updated.name });
  }
  return updated;
};

const deleteBrand = async (id) => {
  const brand = await getBrandById(id);
  const inUse = await Product.countDocuments({ brand: brand.name });
  if (inUse) {
    throw httpError(
      409,
      `${inUse} ${inUse === 1 ? "product uses" : "products use"} this brand. Change them first.`,
    );
  }
  return Brand.findByIdAndDelete(id);
};

const approveBrand = async (id) =>
  Brand.findByIdAndUpdate(
    id,
    { status: "approved", isActive: true },
    { returnDocument: "after", runValidators: true },
  ).lean();

const rejectBrand = async (id) =>
  Brand.findByIdAndUpdate(
    id,
    { status: "rejected", isActive: false },
    { returnDocument: "after", runValidators: true },
  ).lean();

const toggleBrandActive = async (id, isActive) =>
  Brand.findOneAndUpdate(
    { _id: id, status: "approved" },
    { isActive },
    { returnDocument: "after", runValidators: true },
  ).lean();

module.exports = {
  listBrands,
  getBrandById,
  getBrandByName,
  createBrand,
  updateBrand,
  deleteBrand,
  approveBrand,
  rejectBrand,
  toggleBrandActive,
};
