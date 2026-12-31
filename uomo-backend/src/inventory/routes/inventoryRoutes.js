const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const inventoryService = require("../services/inventoryService");
const validate = require("../../middlewares/validate");
const { protect, can } = require("../../middlewares/authMiddleware");
const { parseListOptions } = require("../../utils/query");
const { objectId } = require("../../cms/schemas/common");

const router = express.Router();
router.use(protect, can("inventory.manage"));

router.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(
      await inventoryService.listStock(req.query, parseListOptions(req.query)),
    );
  }),
);
router.get(
  "/movements",
  asyncHandler(async (req, res) => {
    res.json(
      await inventoryService.listMovements(
        req.query,
        parseListOptions(req.query),
      ),
    );
  }),
);
router.post(
  "/adjust",
  validate(
    z.object({
      productId: objectId,
      variantId: objectId.optional(),
      change: z
        .number()
        .int("Use a whole number")
        .refine((value) => value !== 0, "Enter a change other than 0"),
      reason: z.enum(["restock", "correction", "damaged", "return"]),
      note: z.string().trim().max(200).default(""),
    }),
  ),
  asyncHandler(async (req, res) => {
    res.json(await inventoryService.adjustStock(req.body, req.user));
  }),
);

module.exports = router;
