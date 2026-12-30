const express = require("express");
const {
  getAllBranches,
  getStoreLocations,
  getBranch,
  createBranch,
  updateBranch,
  deleteBranch,
  getMerchantBranches,
} = require("../controllers/branchController");
const {
  protect,
  admin,
  merchant,
  merchantOrAdmin,
} = require("../../middlewares/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", getAllBranches);
router.get("/store-locator", getStoreLocations);
router.get("/merchant/my-branches", protect, merchant, getMerchantBranches);
router.post("/admin", protect, admin, createBranch);
router.put("/admin/:id", protect, admin, updateBranch);
router.delete("/admin/:id", protect, admin, deleteBranch);
router.get("/:id", getBranch);

// Merchant-only routes (approved merchants only)
router.post("/", protect, merchantOrAdmin, createBranch);
router.put("/:id", protect, merchantOrAdmin, updateBranch);
router.delete("/:id", protect, merchantOrAdmin, deleteBranch);

module.exports = router;
