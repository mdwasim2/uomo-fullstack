const express = require("express");
const asyncHandler = require("express-async-handler");
const analyticsService = require("../services/analyticsService");
const vitalsService = require("../services/vitalsService");
const websiteService = require("../services/websiteService");
const validate = require("../../middlewares/validate");
const { vitalsLimiter } = require("../../middlewares/security");
const {
  protect,
  can,
  dashboardUser,
} = require("../../middlewares/authMiddleware");

const router = express.Router();

// Sent by the storefront for every visitor, so there is no sign-in
router.post(
  "/vitals",
  vitalsLimiter,
  validate(vitalsService.vitalsSchema),
  asyncHandler(async (req, res) => {
    await vitalsService.record(req.body);
    res.status(204).end();
  }),
);

router.use(protect);

router.get(
  "/vitals",
  can("reports.view"),
  asyncHandler(async (req, res) => {
    res.json(await vitalsService.getVitals(req.query));
  }),
);
router.get(
  "/website",
  dashboardUser,
  asyncHandler(async (req, res) => {
    res.json(await websiteService.getWebsite(req.user));
  }),
);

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
