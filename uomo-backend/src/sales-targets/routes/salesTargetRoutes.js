const express = require("express");
const {
  getSalesTargetsSummary,
  updateCurrentSalesTarget,
} = require("../controllers/salesTargetController");
const {
  protect,
  admin,
  merchantOrAdmin,
} = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/summary", protect, merchantOrAdmin, getSalesTargetsSummary);
router.put("/:periodType", protect, admin, updateCurrentSalesTarget);

module.exports = router;
