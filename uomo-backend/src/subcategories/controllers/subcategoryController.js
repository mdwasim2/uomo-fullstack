const asyncHandler = require("express-async-handler");
const subcategoryService = require("../services/subcategoryService");

const getAllSubcategories = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.query.category) filter.category = req.query.category;
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await subcategoryService.listSubcategories(filter, params);
  res.json(result);
});

const getSubcategory = asyncHandler(async (req, res) => {
  const subcategory = await subcategoryService.getSubcategoryById(
    req.params.id,
  );
  if (!subcategory) {
    res.status(404);
    throw new Error("Subcategory not found");
  }
  res.json(subcategory);
});

const createSubcategory = asyncHandler(async (req, res) => {
  if (req.file) req.body.image = req.file;

  const subcategoryData = {
    ...req.body,
    isActive: req.user.role === "admin" ? true : false, // Admin creates active, merchant creates inactive
  };

  const subcategory =
    await subcategoryService.createSubcategory(subcategoryData);
  res.status(201).json(subcategory);
});

const updateSubcategory = asyncHandler(async (req, res) => {
  if (req.file) req.body.image = req.file;

  const subcategory = await subcategoryService.updateSubcategory(
    req.params.id,
    req.body,
  );
  if (!subcategory) {
    res.status(404);
    throw new Error("Subcategory not found");
  }
  res.json(subcategory);
});

const deleteSubcategory = asyncHandler(async (req, res) => {
  const subcategory = await subcategoryService.deleteSubcategory(req.params.id);
  if (!subcategory) {
    res.status(404);
    throw new Error("Subcategory not found");
  }
  res.json({ message: "Subcategory removed" });
});

const getSubcategoriesByCategory = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await subcategoryService.getSubcategoriesByCategory(
    req.params.categoryId,
    filter,
    params,
  );
  res.json(result);
});

const approveSubcategory = asyncHandler(async (req, res) => {
  const subcategory = await subcategoryService.updateSubcategory(
    req.params.id,
    {
      isActive: true,
    },
  );
  if (!subcategory) {
    res.status(404);
    throw new Error("Subcategory not found");
  }
  res.json({
    message: "Subcategory approved successfully",
    subcategory,
  });
});

const getPendingSubcategories = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };

  const result = await subcategoryService.listSubcategories(
    { isActive: false },
    params,
  );
  res.json(result);
});

module.exports = {
  getAllSubcategories,
  getSubcategory,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
  getSubcategoriesByCategory,
  approveSubcategory,
  getPendingSubcategories,
};
