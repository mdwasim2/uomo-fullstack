const Brand = require("../../models/brandModel");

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

const updateBrand = async (id, payload) =>
  Brand.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();

const deleteBrand = async (id) => Brand.findByIdAndDelete(id);

const approveBrand = async (id) =>
  Brand.findByIdAndUpdate(
    id,
    { status: "approved", isActive: true },
    { new: true, runValidators: true },
  ).lean();

const rejectBrand = async (id) =>
  Brand.findByIdAndUpdate(
    id,
    { status: "rejected", isActive: false },
    { new: true, runValidators: true },
  ).lean();

const toggleBrandActive = async (id, isActive) =>
  Brand.findOneAndUpdate(
    { _id: id, status: "approved" },
    { isActive },
    { new: true, runValidators: true },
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
