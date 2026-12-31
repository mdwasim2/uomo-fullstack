const express = require("express");
const {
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
} = require("../controllers/brandController");
const {
  protect,
  can,
  merchant,
  canOrMerchant,
} = require("../../middlewares/authMiddleware");

const router = express.Router();

// Public (approved brand list for product dropdown)
router.get("/", protect, canOrMerchant("products.manage"), getAllBrands);
router.get("/:id", getBrand);

// Merchant and admin can create
router.post("/", protect, canOrMerchant("products.manage"), createBrand);
router.put("/:id", protect, canOrMerchant("products.manage"), updateBrand);
router.delete("/:id", protect, canOrMerchant("products.manage"), deleteBrand);

// Admin brand approval
router.get("/admin/pending", protect, can("products.manage"), getPendingBrands);
router.put("/:id/approve", protect, can("products.manage"), approveBrand);
router.put("/:id/reject", protect, can("products.manage"), rejectBrand);
router.put(
  "/:id/toggle-active",
  protect,
  can("products.manage"),
  toggleBrandActive,
);

// Merchant endpoint for own brands
router.get("/merchant/my-brands", protect, merchant, getMerchantBrands);

module.exports = router;
