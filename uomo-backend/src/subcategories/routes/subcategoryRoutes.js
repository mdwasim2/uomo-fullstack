const express = require("express");
const {
  getAllSubcategories,
  getSubcategory,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
  getSubcategoriesByCategory,
  approveSubcategory,
  getPendingSubcategories,
} = require("../controllers/subcategoryController");
const { protect, can, merchant } = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const router = express.Router();

// Public routes
router.get("/", getAllSubcategories);
router.get("/:id", getSubcategory);

// Get subcategories by category
router.get("/category/:categoryId", getSubcategoriesByCategory);

// Admin routes
router.post(
  "/",
  protect,
  can("categories.manage"),
  imageUpload.single("image"),
  createSubcategory,
);
router.put(
  "/:id",
  protect,
  can("categories.manage"),
  imageUpload.single("image"),
  updateSubcategory,
);
router.delete("/:id", protect, can("categories.manage"), deleteSubcategory);
router.put(
  "/:id/approve",
  protect,
  can("categories.manage"),
  approveSubcategory,
);
router.get(
  "/admin/pending",
  protect,
  can("categories.manage"),
  getPendingSubcategories,
);

// Merchant routes (creates inactive subcategories)
router.post(
  "/merchant",
  protect,
  merchant,
  imageUpload.single("image"),
  createSubcategory,
);

module.exports = router;
