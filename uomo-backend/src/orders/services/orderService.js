const mongoose = require("mongoose");
const Order = require("../../models/orderModel");
const httpError = require("../../utils/httpError");
const { contains, escapeRegex } = require("../../utils/query");
const { quoteOrder } = require("./pricingService");
const stockService = require("../../inventory/services/stockService");
const couponService = require("../../coupons/services/couponService");
const { notify } = require("../../notifications/services/notificationService");
const { sendMail, isMailConfigured } = require("../../utils/mailer");

/** Statuses an order may move to from each status. */
const NEXT_STATUSES = {
  pending: ["processing", "paid", "shipped", "delivered", "cancelled"],
  paid: ["processing", "shipped", "delivered", "cancelled"],
  processing: ["shipped", "delivered", "cancelled"],
  shipped: ["delivered", "cancelled", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

const orderNumber = (order) => `#${String(order._id).slice(-8).toUpperCase()}`;

const customerName = (order) =>
  [order.billingAddress?.firstName, order.billingAddress?.lastName]
    .filter(Boolean)
    .join(" ") || "Guest";

/** Money kept from an order; the one definition used by every report. */
const REVENUE_STATUSES = { $nin: ["cancelled"] };

const buildFilter = ({
  status,
  paymentStatus,
  paymentMethod,
  search,
  range,
}) => {
  const filter = {};
  if (status) filter.status = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  if (range) filter.createdAt = range;
  if (search) {
    const value = String(search).trim().replace(/^#/, "");
    filter.$or = [
      { "billingAddress.firstName": contains(value) },
      { "billingAddress.lastName": contains(value) },
      { "billingAddress.email": contains(value) },
      { "billingAddress.phone": contains(value) },
      { trackingNumber: contains(value) },
    ];
    if (/^[0-9a-f]{4,24}$/i.test(value)) {
      filter.$or.push({
        $expr: {
          $regexMatch: {
            input: { $toString: "$_id" },
            regex: `${escapeRegex(value.toLowerCase())}$`,
          },
        },
      });
    }
  }
  return filter;
};

const listOrders = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const [items, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .populate("items.product", "name slug price images")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

/** Orders per status, for the tabs above the order list. */
const countByStatus = async () => {
  const rows = await Order.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map((row) => [row._id, row.count]));
};

const getOrderById = async (id) => {
  if (!mongoose.isValidObjectId(id)) return null;
  return Order.findById(id)
    .populate("user", "name email phone createdAt")
    .populate("items.product", "name slug price images")
    .lean();
};

/** Staff notes and names are not for customers. */
const forCustomer = (order) => {
  const { timeline = [] } = order;
  return {
    ...order,
    internalNotes: undefined,
    timeline: timeline.map(({ event, createdAt }) => ({ event, createdAt })),
  };
};

const emailConfirmation = (order) => {
  const to = order.billingAddress?.email;
  if (!to || !isMailConfigured()) return;
  const lines = order.items
    .map(
      (item) =>
        `${item.quantity} x ${item.productName}: BDT ${item.price * item.quantity}`,
    )
    .join("\n");
  sendMail({
    to,
    subject: `Order ${orderNumber(order)} received`,
    text: `Thank you for your order.\n\n${lines}\n\nDelivery: BDT ${order.deliveryCharge}\nTotal: BDT ${order.total}\n\nYour order number is ${orderNumber(order)}. Use it with this email address to track your order.`,
  }).catch((error) => console.error("Order email failed:", error.message));
};

const placeOrder = async ({ items, couponCode, expectedTotal, ...details }) => {
  const { billingAddress, shippingAddressDetails, user } = details;
  const quote = await quoteOrder({
    items,
    couponCode,
    city: shippingAddressDetails.city,
    district: shippingAddressDetails.province,
    userId: user,
    email: billingAddress.email,
  });

  // The customer must agree to the amount they are charged
  if (
    expectedTotal !== undefined &&
    Math.abs(Number(expectedTotal) - quote.total) > 0.01
  ) {
    throw httpError(
      409,
      "Prices or delivery changed since you opened checkout. Check the new total and try again.",
    );
  }

  const order = new Order({
    ...details,
    items: quote.lines.map(
      ({ category: _category, trackInventory: _track, ...line }) => line,
    ),
    subtotal: quote.subtotal,
    discount: quote.discount,
    couponCode: quote.coupon?.code || "",
    deliveryCharge: quote.deliveryCharge,
    deliveryZone: quote.deliveryZone,
    total: quote.total,
    status: "pending",
    paymentStatus: "pending",
    stockReserved: true,
    timeline: [{ event: "Order placed" }],
  });
  await order.validate();

  if (quote.coupon) await couponService.redeemCoupon(quote.coupon.code);
  try {
    await stockService.reserveLines(quote.lines, {
      orderId: order._id,
      userId: user,
    });
  } catch (error) {
    if (quote.coupon) await couponService.releaseCoupon(quote.coupon.code);
    throw error;
  }

  try {
    await order.save();
  } catch (error) {
    await stockService.restoreLines(
      quote.lines.filter((line) => line.trackInventory),
      { orderId: order._id, reason: "cancellation" },
    );
    if (quote.coupon) await couponService.releaseCoupon(quote.coupon.code);
    throw error;
  }

  await notify({
    type: "order",
    title: `New order ${orderNumber(order)}`,
    body: `${customerName(order)}, ৳${order.total.toLocaleString("en-US")}`,
    link: `/orders/${order._id}`,
    permission: "orders.view",
  });
  emailConfirmation(order);
  return order.toObject();
};

/** Return stock and the coupon use, once, for an order that will not ship. */
const releaseOrder = async (order, { userId, reason }) => {
  const released = await Order.findOneAndUpdate(
    { _id: order._id, stockReserved: true },
    { $set: { stockReserved: false } },
  );
  if (released) {
    await stockService.restoreLines(order.items, {
      orderId: order._id,
      userId,
      reason,
    });
  }
  if (order.couponCode) await couponService.releaseCoupon(order.couponCode);
};

const updateOrder = async (id, changes, actor) => {
  const order = await getOrderById(id);
  if (!order) throw httpError(404, "Order not found");

  const set = {};
  const events = [];
  const say = (event) => events.push({ event, userName: actor?.name || "" });

  if (changes.status && changes.status !== order.status) {
    if (!NEXT_STATUSES[order.status]?.includes(changes.status)) {
      throw httpError(
        400,
        `An order that is ${order.status} cannot be changed to ${changes.status}`,
      );
    }
    set.status = changes.status;
    say(`Marked as ${changes.status}`);
    // Cash is collected at the door
    if (
      changes.status === "delivered" &&
      order.paymentMethod === "cod" &&
      order.paymentStatus === "pending" &&
      !changes.paymentStatus
    ) {
      set.paymentStatus = "paid";
      set.paidAt = new Date();
      say("Cash collected on delivery");
    }
  }

  if (changes.paymentStatus && changes.paymentStatus !== order.paymentStatus) {
    set.paymentStatus = changes.paymentStatus;
    if (changes.paymentStatus === "paid") set.paidAt = new Date();
    if (changes.paymentStatus === "refunded") set.refundedAmount = order.total;
    say(`Payment marked as ${changes.paymentStatus.replace("_", " ")}`);
  }

  ["courier", "trackingNumber", "trackingUrl", "paymentReference"].forEach(
    (key) => {
      if (changes[key] !== undefined && changes[key] !== (order[key] || "")) {
        set[key] = changes[key];
      }
    },
  );
  if (set.trackingNumber) say(`Tracking number ${set.trackingNumber} added`);

  ["billingAddress", "shippingAddressDetails"].forEach((key) => {
    if (changes[key]) set[key] = changes[key];
  });
  if (set.shippingAddressDetails) {
    set.shippingAddress = set.shippingAddressDetails.formatted;
    say("Delivery address changed");
  }

  if (!Object.keys(set).length) return order;

  // The status condition stops two staff members from cancelling it twice
  const updated = await Order.findOneAndUpdate(
    { _id: id, status: order.status },
    {
      $set: set,
      ...(events.length ? { $push: { timeline: { $each: events } } } : {}),
    },
    { returnDocument: "after", runValidators: true },
  );
  if (!updated) {
    throw httpError(409, "Someone else just changed this order. Reload it.");
  }

  if (set.status === "cancelled") {
    await releaseOrder(order, { userId: actor?.id, reason: "cancellation" });
  }
  return getOrderById(id);
};

const addNote = async (id, text, actor) => {
  const order = await Order.findByIdAndUpdate(
    id,
    { $push: { internalNotes: { text, userName: actor.name } } },
    { returnDocument: "after" },
  );
  if (!order) throw httpError(404, "Order not found");
  return getOrderById(id);
};

/** Record a refund paid out by staff. It does not move money by itself. */
const recordRefund = async (id, amount, actor, note) => {
  const order = await getOrderById(id);
  if (!order) throw httpError(404, "Order not found");
  if (!["paid", "partially_refunded"].includes(order.paymentStatus)) {
    throw httpError(400, "Only a paid order can be refunded");
  }
  const refunded = order.refundedAmount || 0;
  const left = Math.round((order.total - refunded) * 100) / 100;
  if (amount > left) {
    throw httpError(400, `At most ৳${left} can still be refunded`);
  }
  const total = Math.round((refunded + amount) * 100) / 100;
  const updated = await Order.findOneAndUpdate(
    // Matches the amount that was checked, so two refunds cannot overlap
    { _id: id, refundedAmount: refunded || { $in: [0, null] } },
    {
      $set: {
        refundedAmount: total,
        paymentStatus: total >= order.total ? "refunded" : "partially_refunded",
      },
      $push: {
        timeline: {
          event: `Refunded ৳${amount}${note ? `: ${note}` : ""}`,
          userName: actor.name,
        },
      },
    },
  );
  if (!updated) throw httpError(409, "This order just changed. Try again.");
  return getOrderById(id);
};

/** Used by payment gateways once they confirm the money arrived. */
const markPaid = async (id, reference) =>
  Order.findOneAndUpdate(
    { _id: id, paymentStatus: { $in: ["pending", "failed"] } },
    {
      $set: {
        paymentStatus: "paid",
        paidAt: new Date(),
        paymentReference: reference,
      },
      $push: { timeline: { event: "Online payment received" } },
    },
    { returnDocument: "after" },
  ).lean();

const cancelByCustomer = async (id, user) => {
  const order = await getOrderById(id);
  if (!order || String(order.user?._id) !== String(user.id)) {
    throw httpError(404, "Order not found");
  }
  if (order.status !== "pending" || order.paymentStatus === "paid") {
    throw httpError(
      400,
      "This order is already being prepared. Contact us to change it.",
    );
  }
  const updated = await updateOrder(
    id,
    { status: "cancelled" },
    { id: user.id, name: "Customer" },
  );
  await notify({
    type: "order",
    title: `Order ${orderNumber(order)} was cancelled`,
    body: `Cancelled by ${customerName(order)}`,
    link: `/orders/${id}`,
    permission: "orders.view",
  });
  return updated;
};

const findOrderForTracking = async (orderId, email) => {
  const emailMatch = new RegExp(`^${escapeRegex(email)}$`, "i");
  const orders = await Order.find({
    $or: [
      { "billingAddress.email": emailMatch },
      { "guestCustomer.email": emailMatch },
    ],
  })
    .populate("items.product", "name")
    .sort("-createdAt")
    .lean();
  return orders.find((order) => String(order._id).endsWith(orderId)) || null;
};

module.exports = {
  NEXT_STATUSES,
  REVENUE_STATUSES,
  orderNumber,
  customerName,
  buildFilter,
  listOrders,
  countByStatus,
  getOrderById,
  forCustomer,
  placeOrder,
  updateOrder,
  addNote,
  recordRefund,
  markPaid,
  cancelByCustomer,
  findOrderForTracking,
};
