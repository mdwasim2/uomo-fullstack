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
  guardPublish,
  merchant,
  canOrMerchant,
} = require("../../middlewares/authMiddleware");

const Model = require("../../models/branchModel");

const router = express.Router();
const guard = guardPublish(Model);

// Public routes
router.get("/", getAllBranches);
router.get("/store-locator", getStoreLocations);
router.get("/merchant/my-branches", protect, merchant, getMerchantBranches);
router.post("/admin", protect, can("content.manage"), guard, createBranch);
router.put("/admin/:id", protect, can("content.manage"), guard, updateBranch);
router.delete(
  "/admin/:id",
  protect,
  can("content.manage"),
  guard,
  deleteBranch,
);
router.get("/:id", getBranch);

// Merchant-only routes (approved merchants only)
router.post("/", protect, canOrMerchant("content.manage"), guard, createBranch);
router.put(
  "/:id",
  protect,
  canOrMerchant("content.manage"),
  guard,
  updateBranch,
);
router.delete(
  "/:id",
  protect,
  canOrMerchant("content.manage"),
  guard,
  deleteBranch,
);

module.exports = router;
