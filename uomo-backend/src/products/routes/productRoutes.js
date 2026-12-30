const express = require("express");
const multer = require("multer");
const {
  getAllProducts,
  getProduct,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  createMerchantProduct,
  getMerchantProducts,
  getMerchantProduct,
  updateMerchantProduct,
  deleteMerchantProduct,
  getProductVariants,
  addProductVariant,
  updateProductVariant,
  deleteProductVariant,
  setProductSpecsController,
  getTopSellingProducts,
  getLatestProducts,
} = require("../controllers/productController");
const {
  protect,
  admin,
  merchant,
  merchantOrAdmin,
} = require("../../middlewares/authMiddleware");

const uploadMiddleware = multer({ storage: multer.memoryStorage() });
const router = express.Router();

// Public routes
router.get("/top-selling", getTopSellingProducts);
router.get("/latest", getLatestProducts);
router.get("/", getAllProducts);
router.get("/slug/:slug", getProductBySlug);
router.get("/:id", getProduct);

// Admin-only routes
router.post(
  "/",
  protect,
  admin,
  uploadMiddleware.array("images", 10),
  createProduct,
);
router.put(
  "/:id",
  protect,
  merchantOrAdmin,
  uploadMiddleware.array("images", 10),
  updateProduct,
);
router.delete("/:id", protect, merchantOrAdmin, deleteProduct);

// Merchant-only routes (approved merchants only)
router.post(
  "/merchant",
  protect,
  merchant,
  uploadMiddleware.array("images", 10),
  createMerchantProduct,
);
router.get("/merchant/my-products", protect, merchant, getMerchantProducts);
router.get("/merchant/:id", protect, merchant, getMerchantProduct);
router.put(
  "/merchant/:id",
  protect,
  merchant,
  uploadMiddleware.array("images", 10),
  updateMerchantProduct,
);
router.delete("/merchant/:id", protect, merchant, deleteMerchantProduct);

// Variant endpoints (merchant/admin)
router.get("/:id/variants", getProductVariants);
router.post(
  "/:id/variants",
  protect,
  merchantOrAdmin,
  uploadMiddleware.array("images", 10),
  addProductVariant,
);
router.put(
  "/:id/variants/:variantId",
  protect,
  merchantOrAdmin,
  uploadMiddleware.array("images", 10),
  updateProductVariant,
);
router.delete(
  "/:id/variants/:variantId",
  protect,
  merchantOrAdmin,
  deleteProductVariant,
);

// Specs endpoint (merchant/admin)
router.put("/:id/specs", protect, merchantOrAdmin, setProductSpecsController);

module.exports = router;
