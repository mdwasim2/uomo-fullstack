const express = require("express");
const multer = require("multer");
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
const {
  protect,
  admin,
  merchant,
} = require("../../middlewares/authMiddleware");

const uploadMiddleware = multer({ storage: multer.memoryStorage() });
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
  admin,
  uploadMiddleware.single("image"),
  createSubcategory,
);
router.put(
  "/:id",
  protect,
  admin,
  uploadMiddleware.single("image"),
  updateSubcategory,
);
router.delete("/:id", protect, admin, deleteSubcategory);
router.put("/:id/approve", protect, admin, approveSubcategory);
router.get("/admin/pending", protect, admin, getPendingSubcategories);

// Merchant routes (creates inactive subcategories)
router.post(
  "/merchant",
  protect,
  merchant,
  uploadMiddleware.single("image"),
  createSubcategory,
);

module.exports = router;
