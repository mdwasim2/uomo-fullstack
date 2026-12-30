const express = require("express");
const asyncHandler = require("express-async-handler");
const analyticsService = require("../services/analyticsService");
const {
  protect,
  can,
  dashboardUser,
} = require("../../middlewares/authMiddleware");

const router = express.Router();
router.use(protect);

router.get(
  "/report",
  can("reports.view"),
  asyncHandler(async (req, res) => {
    res.json(await analyticsService.getReport(req.query));
  }),
);
router.get(
  "/tasks",
  dashboardUser,
  asyncHandler(async (req, res) => {
    res.json(await analyticsService.getTasks(req.user));
  }),
);

module.exports = router;
