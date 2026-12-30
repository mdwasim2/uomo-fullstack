const express = require("express");
const multer = require("multer");
const {
  getAllCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  approveCategory,
  getPendingCategories,
} = require("../controllers/categoryController");
const {
  protect,
  admin,
  merchant,
} = require("../../middlewares/authMiddleware");

const uploadMiddleware = multer({ storage: multer.memoryStorage() });
const router = express.Router();

// Public routes
router.get("/", getAllCategories);
router.get("/:id", getCategory);

// Admin routes
router.post(
  "/",
  protect,
  admin,
  uploadMiddleware.single("image"),
  createCategory,
);
router.put(
  "/:id",
  protect,
  admin,
  uploadMiddleware.single("image"),
  updateCategory,
);
router.delete("/:id", protect, admin, deleteCategory);
router.put("/:id/approve", protect, admin, approveCategory);
router.get("/admin/pending", protect, admin, getPendingCategories);

// Merchant routes (creates inactive categories)
router.post(
  "/merchant",
  protect,
  merchant,
  uploadMiddleware.single("image"),
  createCategory,
);

module.exports = router;
