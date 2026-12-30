const express = require("express");
const {
  getAllCategories,
  getCategory,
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
router.get("/:id", getCategory);

// Admin routes
router.post(
  "/",
  protect,
  can("products.manage"),
  imageUpload.single("image"),
  createCategory,
);
router.put(
  "/order",
  protect,
  can("products.manage"),
  validate(z.object({ ids: z.array(objectId).max(500) })),
  reorderCategories,
);
router.put(
  "/:id",
  protect,
  can("products.manage"),
  imageUpload.single("image"),
  updateCategory,
);
router.delete("/:id", protect, can("products.manage"), deleteCategory);
router.put("/:id/approve", protect, can("products.manage"), approveCategory);
router.get(
  "/admin/pending",
  protect,
  can("products.manage"),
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
