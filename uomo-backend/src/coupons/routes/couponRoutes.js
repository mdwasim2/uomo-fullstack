const express = require("express");
const asyncHandler = require("express-async-handler");
const couponService = require("../services/couponService");
const validate = require("../../middlewares/validate");
const { protect, can } = require("../../middlewares/authMiddleware");
const { parseListOptions, assertObjectId } = require("../../utils/query");
const { z } = require("zod");

const router = express.Router();
router.use(protect, can("marketing.manage"));

const date = z
  .union([z.literal(""), z.null(), z.coerce.date()])
  .transform((value) => value || null)
  .optional();

const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, "Use 3 to 30 letters, numbers or dashes"),
    description: z.string().trim().max(200).default(""),
    type: z.enum(["percent", "fixed", "free_shipping"]),
    value: z.number().min(0).default(0),
    minSubtotal: z.number().min(0).default(0),
    maxDiscount: z.number().min(0).default(0),
    usageLimit: z.number().int().min(0).default(0),
    perCustomerLimit: z.number().int().min(0).default(0),
    startsAt: date,
    endsAt: date,
    categories: z.array(z.string().trim().min(1)).max(50).default([]),
    isActive: z.boolean().default(true),
  })
  .refine((item) => item.type === "free_shipping" || item.value > 0, {
    path: ["value"],
    message: "Enter a discount above 0",
  })
  .refine((item) => item.type !== "percent" || item.value <= 100, {
    path: ["value"],
    message: "A percentage cannot be above 100",
  })
  .refine(
    (item) => !item.startsAt || !item.endsAt || item.startsAt < item.endsAt,
    { path: ["endsAt"], message: "The end must be after the start" },
  );

router.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(
      await couponService.listCoupons(req.query, parseListOptions(req.query)),
    );
  }),
);
router.post(
  "/",
  validate(couponSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await couponService.saveCoupon(null, req.body));
  }),
);
router.put(
  "/:id",
  validate(couponSchema),
  asyncHandler(async (req, res) => {
    res.json(
      await couponService.saveCoupon(assertObjectId(req.params.id), req.body),
    );
  }),
);
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await couponService.deleteCoupon(assertObjectId(req.params.id));
    res.json({ message: "Coupon deleted" });
  }),
);

module.exports = router;
