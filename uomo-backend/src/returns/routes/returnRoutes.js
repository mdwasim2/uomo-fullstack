const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const returnService = require("../services/returnService");
const validate = require("../../middlewares/validate");
const { protect, can } = require("../../middlewares/authMiddleware");
const { formLimiter } = require("../../middlewares/security");
const { parseListOptions, assertObjectId } = require("../../utils/query");
const { objectId } = require("../../cms/schemas/common");

const router = express.Router();
router.use(protect);

router.get(
  "/mine",
  asyncHandler(async (req, res) => {
    res.json(
      await returnService.listReturns(
        { user: req.user.id },
        parseListOptions(req.query),
      ),
    );
  }),
);
router.post(
  "/",
  formLimiter,
  validate(
    z.object({
      orderId: objectId,
      items: z
        .array(
          z.object({ orderItem: objectId, quantity: z.number().int().min(1) }),
        )
        .min(1, "Choose at least one item"),
      reason: z.enum(
        [
          "wrong_size",
          "damaged",
          "not_as_described",
          "wrong_item",
          "changed_mind",
          "other",
        ],
        { error: "Choose a reason" },
      ),
      details: z.string().trim().max(1000).default(""),
    }),
  ),
  asyncHandler(async (req, res) => {
    res.status(201).json(await returnService.requestReturn(req.user, req.body));
  }),
);

router.get(
  "/",
  can("orders.view"),
  asyncHandler(async (req, res) => {
    res.json(
      await returnService.listReturns(
        req.query.status ? { status: req.query.status } : {},
        parseListOptions(req.query),
      ),
    );
  }),
);
router.put(
  "/:id",
  can("orders.manage"),
  validate(
    z.object({
      status: z
        .enum(["approved", "rejected", "received", "refunded"])
        .optional(),
      response: z.string().trim().max(1000).optional(),
      refundAmount: z.number().min(0).optional(),
      restock: z.boolean().optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    res.json(
      await returnService.updateReturn(
        assertObjectId(req.params.id),
        req.body,
        req.user,
      ),
    );
  }),
);

module.exports = router;
