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
  can,
  merchant,
  canOrMerchant,
} = require("../../middlewares/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", getAllBranches);
router.get("/store-locator", getStoreLocations);
router.get("/merchant/my-branches", protect, merchant, getMerchantBranches);
router.post("/admin", protect, can("content.manage"), createBranch);
router.put("/admin/:id", protect, can("content.manage"), updateBranch);
router.delete("/admin/:id", protect, can("content.manage"), deleteBranch);
router.get("/:id", getBranch);

// Merchant-only routes (approved merchants only)
router.post("/", protect, canOrMerchant("content.manage"), createBranch);
router.put("/:id", protect, canOrMerchant("content.manage"), updateBranch);
router.delete("/:id", protect, canOrMerchant("content.manage"), deleteBranch);

module.exports = router;
