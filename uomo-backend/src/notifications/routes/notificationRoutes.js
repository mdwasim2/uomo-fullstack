const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const notificationService = require("../services/notificationService");
const validate = require("../../middlewares/validate");
const { protect, dashboardUser } = require("../../middlewares/authMiddleware");
const { objectId } = require("../../cms/schemas/common");

const router = express.Router();
router.use(protect, dashboardUser);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    res.json(await notificationService.listNotifications(req.user, { limit }));
  }),
);
// Without ids, everything is marked as read
router.put(
  "/read",
  validate(z.object({ ids: z.array(objectId).max(100).optional() })),
  asyncHandler(async (req, res) => {
    await notificationService.markRead(req.user, req.body.ids);
    res.json({ message: "Marked as read" });
  }),
);

module.exports = router;
