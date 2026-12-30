const asyncHandler = require("express-async-handler");
const categoryService = require("../services/categoryService");

const getAllCategories = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await categoryService.listCategories(filter, params);
  res.json(result);
});

const getCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }
  res.json(category);
});

const createCategory = asyncHandler(async (req, res) => {
  if (req.file) {
    req.body.image = req.file;
  }

  const categoryData = {
    ...req.body,
    isActive: req.user.role === "admin" ? true : false, // Admin creates active, merchant creates inactive
  };

  const category = await categoryService.createCategory(categoryData);
  res.status(201).json(category);
});

const updateCategory = asyncHandler(async (req, res) => {
  if (req.file) {
    req.body.image = req.file;
  }

  const category = await categoryService.updateCategory(
    req.params.id,
    req.body,
  );
  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }
  res.json(category);
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.deleteCategory(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }
  res.json({ message: "Category removed" });
});

const approveCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, {
    isActive: true,
  });
  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }
  res.json({
    message: "Category approved successfully",
    category,
  });
});

const getPendingCategories = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };

  const result = await categoryService.listCategories(
    { isActive: false },
    params,
  );
  res.json(result);
});

module.exports = {
  getAllCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  approveCategory,
  getPendingCategories,
};
