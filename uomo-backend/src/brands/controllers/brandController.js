const asyncHandler = require("express-async-handler");
const brandService = require("../services/brandService");

const getAllBrands = asyncHandler(async (req, res) => {
  const statusFilter = req.query.status;
  const isActiveFilter = req.query.isActive;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 100;

  const filter = {};
  if (statusFilter) {
    filter.status = statusFilter;
  } else {
    // by default only approved brands (for public product creation)
    filter.status = "approved";
    filter.isActive = true;
  }

  if (typeof isActiveFilter !== "undefined") {
    filter.isActive = isActiveFilter === "true";
  }

  const result = await brandService.listBrands(filter, { page, limit });
  res.json(result);
});

const getBrand = asyncHandler(async (req, res) => {
  const brand = await brandService.getBrandById(req.params.id);
  if (!brand) {
    res.status(404);
    throw new Error("Brand not found");
  }
  res.json(brand);
});

const createBrand = asyncHandler(async (req, res) => {
  const existing = await brandService.getBrandByName(req.body.name);
  if (existing) {
    res.status(400);
    throw new Error("Brand already exists");
  }

  const brandData = {
    name: req.body.name.trim(),
    merchant: req.user.id,
    status: req.user.role === "admin" ? "approved" : "pending",
    isActive: req.user.role === "admin",
  };

  const brand = await brandService.createBrand(brandData);
  res.status(201).json(brand);
});

const updateBrand = asyncHandler(async (req, res) => {
  const brand = await brandService.getBrandById(req.params.id);
  if (!brand) {
    res.status(404);
    throw new Error("Brand not found");
  }

  if (
    req.user.role !== "admin" &&
    brand.merchant.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to update this brand");
  }

  const updated = await brandService.updateBrand(req.params.id, {
    name: req.body.name || brand.name,
  });
  res.json(updated);
});

const deleteBrand = asyncHandler(async (req, res) => {
  const brand = await brandService.getBrandById(req.params.id);
  if (!brand) {
    res.status(404);
    throw new Error("Brand not found");
  }

  if (
    req.user.role !== "admin" &&
    brand.merchant.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to delete this brand");
  }

  await brandService.deleteBrand(req.params.id);
  res.json({ message: "Brand removed" });
});

const approveBrand = asyncHandler(async (req, res) => {
  const updated = await brandService.approveBrand(req.params.id);
  if (!updated) {
    res.status(404);
    throw new Error("Brand not found");
  }
  res.json(updated);
});

const rejectBrand = asyncHandler(async (req, res) => {
  const updated = await brandService.rejectBrand(req.params.id);
  if (!updated) {
    res.status(404);
    throw new Error("Brand not found");
  }
  res.json(updated);
});

const toggleBrandActive = asyncHandler(async (req, res) => {
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    res.status(400);
    throw new Error("isActive must be a boolean value");
  }

  const updated = await brandService.toggleBrandActive(req.params.id, isActive);
  if (!updated) {
    res.status(404);
    throw new Error("Approved brand not found");
  }

  res.json({
    message: `Brand ${isActive ? "activated" : "deactivated"} successfully`,
    brand: updated,
  });
});

const getPendingBrands = asyncHandler(async (req, res) => {
  const result = await brandService.listBrands(
    { status: "pending" },
    {
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 100,
    },
  );
  res.json(result);
});

const getMerchantBrands = asyncHandler(async (req, res) => {
  const result = await brandService.listBrands(
    { merchant: req.user._id },
    {
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 100,
    },
  );
  res.json(result);
});

module.exports = {
  getAllBrands,
  getBrand,
  createBrand,
  updateBrand,
  deleteBrand,
  approveBrand,
  rejectBrand,
  toggleBrandActive,
  getPendingBrands,
  getMerchantBrands,
};
