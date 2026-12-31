const asyncHandler = require("express-async-handler");
const sslcommerz = require("../services/sslcommerzService");
const orderService = require("../../orders/services/orderService");
const Order = require("../../models/orderModel");
const httpError = require("../../utils/httpError");
const { parseListOptions, parseDateRange } = require("../../utils/query");

const storefront = () =>
  (process.env.STOREFRONT_URL || "http://localhost:3000").replace(/\/$/, "");

/** The order's owner, or a guest who knows the id and the phone on it. */
const findPayableOrder = async (req) => {
  const order = await orderService.getOrderById(String(req.body.orderId || ""));
  const isOwner =
    order?.user && String(order.user._id) === String(req.user?.id);
  const isGuest =
    order &&
    !order.user &&
    String(req.body.phone || "") === order.billingAddress.phone;
  if (!isOwner && !isGuest) throw httpError(404, "Order not found");
  if (order.paymentStatus === "paid") {
    throw httpError(400, "This order is already paid");
  }
  if (order.status === "cancelled") {
    throw httpError(400, "This order was cancelled");
  }
  return order;
};

const startSslCommerz = asyncHandler(async (req, res) => {
  const order = await findPayableOrder(req);
  res.status(201).json({ gatewayUrl: await sslcommerz.createSession(order) });
});

/** The customer's browser returns here from the payment page. */
const returnFromSslCommerz = (outcome) =>
  asyncHandler(async (req, res) => {
    let result = outcome;
    if (outcome === "success") {
      const order = await sslcommerz
        .confirmPayment(req.body.val_id)
        .catch((error) => {
          console.error("SSLCommerz validation failed:", error.message);
          return null;
        });
      result = order ? "success" : "pending";
    }
    res.redirect(303, `${storefront()}/cart/order-recived?payment=${result}`);
  });

const sslCommerzIpn = asyncHandler(async (req, res) => {
  await sslcommerz.confirmPayment(req.body.val_id);
  res.json({ message: "Received" });
});

/** Payments page in the dashboard: totals by state, and the orders behind them. */
const listPayments = asyncHandler(async (req, res) => {
  const range = parseDateRange(req.query);
  const base = range ? { createdAt: range } : {};
  const [result, totals] = await Promise.all([
    orderService.listOrders(
      orderService.buildFilter({ ...req.query, range }),
      parseListOptions(req.query),
    ),
    Order.aggregate([
      { $match: { ...base, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: null,
          received: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$paymentStatus",
                    ["paid", "partially_refunded", "refunded"],
                  ],
                },
                "$total",
                0,
              ],
            },
          },
          outstanding: {
            $sum: {
              $cond: [
                { $in: ["$paymentStatus", ["pending", "failed"]] },
                "$total",
                0,
              ],
            },
          },
          refunded: { $sum: { $ifNull: ["$refundedAmount", 0] } },
        },
      },
    ]),
  ]);
  const { received = 0, outstanding = 0, refunded = 0 } = totals[0] || {};
  res.json({ ...result, totals: { received, outstanding, refunded } });
});

module.exports = {
  startSslCommerz,
  returnFromSslCommerz,
  sslCommerzIpn,
  listPayments,
};
