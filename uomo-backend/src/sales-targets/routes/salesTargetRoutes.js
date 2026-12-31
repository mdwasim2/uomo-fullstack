const express = require("express");
const {
  getSalesTargetsSummary,
  updateCurrentSalesTarget,
} = require("../controllers/salesTargetController");
const { protect, can } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/summary", protect, can("reports.view"), getSalesTargetsSummary);
router.put(
  "/:periodType",
  protect,
  can("settings.manage"),
  updateCurrentSalesTarget,
);

module.exports = router;
