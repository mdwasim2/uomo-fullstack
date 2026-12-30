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
  admin,
  merchant,
  merchantOrAdmin,
} = require("../../middlewares/authMiddleware");

const router = express.Router();

// Public (approved brand list for product dropdown)
router.get("/", protect, merchantOrAdmin, getAllBrands);
router.get("/:id", getBrand);

// Merchant and admin can create
router.post("/", protect, merchantOrAdmin, createBrand);
router.put("/:id", protect, merchantOrAdmin, updateBrand);
router.delete("/:id", protect, merchantOrAdmin, deleteBrand);

// Admin brand approval
router.get("/admin/pending", protect, admin, getPendingBrands);
router.put("/:id/approve", protect, admin, approveBrand);
router.put("/:id/reject", protect, admin, rejectBrand);
router.put("/:id/toggle-active", protect, admin, toggleBrandActive);

// Merchant endpoint for own brands
router.get("/merchant/my-brands", protect, merchant, getMerchantBrands);

module.exports = router;
