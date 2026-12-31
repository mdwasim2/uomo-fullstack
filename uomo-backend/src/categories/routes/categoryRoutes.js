const express = require("express");
const {
  getAllCategories,
  getCategory,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
  approveCategory,
  getPendingCategories,
  reorderCategories,
} = require("../controllers/categoryController");
const { protect, can, merchant } = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const { z } = require("zod");
const validate = require("../../middlewares/validate");
const { objectId } = require("../../cms/schemas/common");

const router = express.Router();

// Public routes
router.get("/", getAllCategories);
router.get("/slug/:slug", getCategoryBySlug);
router.get("/:id", getCategory);

// Admin routes
router.post(
  "/",
  protect,
  can("categories.manage"),
  imageUpload.single("image"),
  createCategory,
);
router.put(
  "/order",
  protect,
  can("categories.manage"),
  validate(z.object({ ids: z.array(objectId).max(500) })),
  reorderCategories,
);
router.put(
  "/:id",
  protect,
  can("categories.manage"),
  imageUpload.single("image"),
  updateCategory,
);
router.delete("/:id", protect, can("categories.manage"), deleteCategory);
router.put("/:id/approve", protect, can("categories.manage"), approveCategory);
router.get(
  "/admin/pending",
  protect,
  can("categories.manage"),
  getPendingCategories,
);

// Merchant routes (creates inactive categories)
router.post(
  "/merchant",
  protect,
  merchant,
  imageUpload.single("image"),
  createCategory,
);

module.exports = router;
