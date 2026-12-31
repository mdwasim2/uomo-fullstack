const asyncHandler = require("express-async-handler");
const { parseListOptions } = require("../../utils/query");
const categoryService = require("../services/categoryService");

const getAllCategories = asyncHandler(async (req, res) => {
  const params = parseListOptions(req.query, {
    limit: 20,
    maxLimit: 1000,
    sort: "displayOrder title",
  });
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

const getCategoryBySlug = asyncHandler(async (req, res) => {
  res.json(await categoryService.getCategoryBySlug(req.params.slug));
});

const createCategory = asyncHandler(async (req, res) => {
  if (req.file) {
    req.body.image = req.file;
  }

  const categoryData = {
    ...req.body,
    // Suggestions from merchants wait for approval
    isActive:
      req.user.role === "merchant"
        ? false
        : req.body.isActive !== "false" && req.body.isActive !== false,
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
  res.locals.subject = category.title;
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
  const params = parseListOptions(req.query, {
    limit: 20,
    maxLimit: 1000,
    sort: "displayOrder title",
  });

  const result = await categoryService.listCategories(
    { isActive: false },
    params,
  );
  res.json(result);
});

const reorderCategories = asyncHandler(async (req, res) => {
  await categoryService.reorderCategories(req.body.ids);
  res.json({ message: "Order saved" });
});

module.exports = {
  reorderCategories,
  getAllCategories,
  getCategory,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
  approveCategory,
  getPendingCategories,
};
