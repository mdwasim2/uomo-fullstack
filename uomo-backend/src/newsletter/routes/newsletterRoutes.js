const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const { subscribeNewsletter } = require("../controllers/newsletterController");
const newsletterService = require("../services/newsletterService");
const validate = require("../../middlewares/validate");
const { protect, can } = require("../../middlewares/authMiddleware");
const { formLimiter } = require("../../middlewares/security");
const { parseListOptions, assertObjectId } = require("../../utils/query");
const { toCsv, sendCsv } = require("../../utils/csv");

const router = express.Router();
const manage = [protect, can("marketing.manage")];

router.post("/subscribe", formLimiter, subscribeNewsletter);

router.get(
  "/",
  manage,
  asyncHandler(async (req, res) => {
    res.json(
      await newsletterService.listSubscribers(
        req.query,
        parseListOptions(req.query),
      ),
    );
  }),
);
router.get(
  "/export",
  manage,
  asyncHandler(async (_req, res) => {
    const { items } = await newsletterService.listSubscribers(
      {},
      { page: 1, limit: 100000, skip: 0, sort: "-createdAt" },
    );
    sendCsv(
      res,
      "subscribers.csv",
      toCsv(
        items
          .filter((item) => item.isActive)
          .map((item) => ({ ...item, joined: item.createdAt })),
        [{ key: "email" }, { key: "source" }, { key: "joined" }],
      ),
    );
  }),
);
router.put(
  "/:id",
  manage,
  validate(z.object({ isActive: z.boolean() })),
  asyncHandler(async (req, res) => {
    res.json(
      await newsletterService.setSubscriberActive(
        assertObjectId(req.params.id),
        req.body.isActive,
      ),
    );
  }),
);
router.delete(
  "/:id",
  manage,
  asyncHandler(async (req, res) => {
    await newsletterService.deleteSubscriber(assertObjectId(req.params.id));
    res.json({ message: "Subscriber removed" });
  }),
);

module.exports = router;
