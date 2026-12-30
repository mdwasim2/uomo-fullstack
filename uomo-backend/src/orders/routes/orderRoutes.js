const express = require("express");
const { z } = require("zod");
const c = require("../controllers/orderController");
const validate = require("../../middlewares/validate");
const {
  protect,
  can,
  optionalProtect,
} = require("../../middlewares/authMiddleware");
const { formLimiter, orderLimiter } = require("../../middlewares/security");
const { objectId } = require("../../cms/schemas/common");

const router = express.Router();
const manage = [protect, can("orders.manage")];

const status = z.enum([
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
]);
const address = z.record(z.string(), z.union([z.string(), z.null()]));

const updateSchema = z.object({
  status: status.optional(),
  paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]).optional(),
  courier: z.string().trim().max(80).optional(),
  trackingNumber: z.string().trim().max(80).optional(),
  trackingUrl: z
    .union([
      z.literal(""),
      z.url({ protocol: /^https?$/, error: "Enter a full tracking link" }),
    ])
    .optional(),
  paymentReference: z.string().trim().max(120).optional(),
  billingAddress: address.optional(),
  shippingAddressDetails: address.optional(),
});

router.post("/track", formLimiter, c.trackOrder);
router.post("/quote", optionalProtect, c.quote);
router.post("/", orderLimiter, optionalProtect, c.createOrder);

router.get("/", protect, c.listOrders);
router.get("/export", protect, can("orders.view"), c.exportOrders);
router.put(
  "/bulk",
  manage,
  validate(z.object({ ids: z.array(objectId).min(1).max(200), status })),
  c.bulkUpdateOrders,
);
router.get("/:id", protect, c.getOrder);
router.put("/:id", manage, validate(updateSchema), c.updateOrder);
router.post("/:id/cancel", protect, c.cancelOrder);
router.post(
  "/:id/notes",
  manage,
  validate(
    z.object({ text: z.string().trim().min(1, "Write a note").max(1000) }),
  ),
  c.addNote,
);
router.post(
  "/:id/refunds",
  manage,
  validate(
    z.object({
      amount: z.number().positive("Enter an amount above 0"),
      note: z.string().trim().max(200).optional(),
    }),
  ),
  c.refundOrder,
);

module.exports = router;
