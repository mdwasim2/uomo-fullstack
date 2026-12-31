const asyncHandler = require("express-async-handler");
const orderService = require("../services/orderService");
const { quoteOrder } = require("../services/pricingService");
const settingsService = require("../../cms/services/settingsService");
const cartService = require("../../cart/services/cartService");
const httpError = require("../../utils/httpError");
const { hasPermission } = require("../../utils/permissions");
const {
  parseListOptions,
  parseDateRange,
  assertObjectId,
} = require("../../utils/query");
const { toCsv, sendCsv } = require("../../utils/csv");

const normalizeAddress = (value = {}) => {
  const safe = value || {};
  const formatted = [
    safe.streetAddress,
    safe.streetAddress2,
    safe.city,
    safe.province,
    safe.postcode,
    safe.country,
  ]
    .filter(Boolean)
    .join(", ");

  return {
    firstName: String(safe.firstName || ""),
    lastName: String(safe.lastName || ""),
    company: String(safe.company || ""),
    country: String(safe.country || ""),
    streetAddress: String(safe.streetAddress || ""),
    streetAddress2: String(safe.streetAddress2 || ""),
    city: String(safe.city || ""),
    province: String(safe.province || ""),
    postcode: String(safe.postcode || ""),
    phone: String(safe.phone || ""),
    email: String(safe.email || ""),
    formatted,
  };
};

const hasRequiredAddressFields = (address = {}) => {
  const streetAddress = String(address.streetAddress || "").trim();
  const province = String(address.province || "").trim();
  const country = String(address.country || "").trim();
  const phone = String(address.phone || "").trim();

  return Boolean(streetAddress && province && country && phone);
};

const listOrders = asyncHandler(async (req, res) => {
  const isStaffView =
    hasPermission(req.user, "orders.view") && req.query.mine !== "true";
  const filter = isStaffView
    ? orderService.buildFilter({
        ...req.query,
        range: parseDateRange(req.query),
      })
    : { user: req.user.id };
  if (isStaffView && req.query.customer) {
    filter.user = assertObjectId(req.query.customer, "customer");
  }

  const result = await orderService.listOrders(
    filter,
    parseListOptions(req.query),
  );
  res.json(
    isStaffView
      ? { ...result, counts: await orderService.countByStatus() }
      : { ...result, items: result.items.map(orderService.forCustomer) },
  );
});

const exportOrders = asyncHandler(async (req, res) => {
  const { items } = await orderService.listOrders(
    orderService.buildFilter({
      ...req.query,
      range: parseDateRange(req.query),
    }),
    { page: 1, limit: 10000 },
  );
  const rows = items.map((order) => ({
    number: orderService.orderNumber(order),
    date: order.createdAt,
    customer: orderService.customerName(order),
    email: order.billingAddress?.email,
    phone: order.billingAddress?.phone,
    address: order.shippingAddress,
    items: order.items
      .map((item) => `${item.quantity} x ${item.productName}`)
      .join("; "),
    subtotal: order.subtotal || order.total - order.deliveryCharge,
    discount: order.discount || 0,
    delivery: order.deliveryCharge,
    total: order.total,
    refunded: order.refundedAmount || 0,
    status: order.status,
    payment: order.paymentStatus,
    method: order.paymentMethod,
  }));
  sendCsv(
    res,
    "orders.csv",
    toCsv(
      rows,
      Object.keys(rows[0] || { number: "" }).map((key) => ({ key })),
    ),
  );
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);
  const isOwner =
    order && String(order.user?._id || "") === String(req.user.id);
  const isStaff = hasPermission(req.user, "orders.view");
  // The same answer for "missing" and "someone else's"
  if (!order || (!isOwner && !isStaff)) throw httpError(404, "Order not found");

  res.json(
    isStaff
      ? { ...order, nextStatuses: orderService.NEXT_STATUSES[order.status] }
      : orderService.forCustomer(order),
  );
});

const trackOrder = asyncHandler(async (req, res) => {
  const orderId = String(req.body.orderId || "")
    .trim()
    .replace(/^#/, "")
    .toLowerCase();
  const email = String(req.body.email || "").trim();

  // Customers see the last 8 characters of the id as their order number
  if (!/^([0-9a-f]{8}|[0-9a-f]{24})$/.test(orderId) || !email) {
    res.status(400);
    throw new Error("Enter a valid order ID and billing email");
  }

  const order = await orderService.findOrderForTracking(orderId, email);
  if (!order) {
    res.status(404);
    throw new Error("No order matches that ID and email");
  }

  // Unauthenticated route: leave out addresses and contact details
  res.json({
    id: order._id,
    status: order.status,
    paymentStatus: order.paymentStatus,
    total: order.total,
    deliveryCharge: order.deliveryCharge,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    courier: order.courier || "",
    trackingNumber: order.trackingNumber || "",
    trackingUrl: order.trackingUrl || "",
    timeline: (order.timeline || []).map(({ event, createdAt }) => ({
      event,
      createdAt,
    })),
    items: order.items.map((item) => ({
      name: item.product?.name || item.productName || "Product",
      quantity: item.quantity,
      price: item.price,
      color: item.color,
      size: item.size,
    })),
  });
});

const quote = asyncHandler(async (req, res) => {
  const { items, couponCode, city, district, email } = req.body;
  const result = await quoteOrder({
    items,
    couponCode,
    city,
    district,
    userId: req.user?.id,
    email: typeof email === "string" ? email.trim() : "",
  });
  res.json({
    ...result,
    lines: result.lines.map(
      ({ category: _c, trackInventory: _t, ...line }) => line,
    ),
  });
});

const createOrder = asyncHandler(async (req, res) => {
  const {
    items,
    total,
    couponCode,
    billingAddress,
    shippingAddressDetails,
    shipToDifferentAddress,
    paymentMethod,
    orderNotes,
    guestCustomer,
  } = req.body;

  const { checkout } = await settingsService.getSettings();
  const isGuest = !req.user?.id;
  if (isGuest && !checkout.guestCheckout) {
    throw httpError(401, "Sign in or create an account to place an order");
  }

  const method = paymentMethod || "cod";
  if (!checkout.payments.some((item) => item.key === method && item.enabled)) {
    throw httpError(400, "Choose one of the available payment methods");
  }

  const billing = normalizeAddress(billingAddress);
  const shipping = normalizeAddress(
    shipToDifferentAddress && shippingAddressDetails
      ? shippingAddressDetails
      : billingAddress,
  );
  if (!hasRequiredAddressFields(billing)) {
    throw httpError(400, "Enter a street address, district and phone number");
  }
  if (!hasRequiredAddressFields(shipping)) {
    throw httpError(400, "Enter a street, district and phone for delivery");
  }

  const guest = {
    firstName: String(guestCustomer?.firstName || billing.firstName).trim(),
    lastName: String(guestCustomer?.lastName || billing.lastName).trim(),
    email: String(guestCustomer?.email || billing.email).trim(),
    phone: String(guestCustomer?.phone || billing.phone).trim(),
  };
  if (isGuest && (!guest.firstName || !guest.phone)) {
    throw httpError(400, "Enter your name and phone number");
  }

  const order = await orderService.placeOrder({
    items,
    couponCode,
    expectedTotal: total,
    user: req.user?.id,
    customerType: isGuest ? "guest" : "registered",
    guestCustomer: isGuest ? guest : undefined,
    billingAddress: billing,
    shippingAddressDetails: shipping,
    shipToDifferentAddress: Boolean(shipToDifferentAddress),
    shippingAddress: shipping.formatted,
    paymentMethod: method,
    orderNotes: String(orderNotes || "").slice(0, 1000),
  });

  if (!isGuest) await cartService.clearCart(req.user.id);
  res.status(201).json(orderService.forCustomer(order));
});

const updateOrder = asyncHandler(async (req, res) => {
  const changes = { ...req.body };
  ["billingAddress", "shippingAddressDetails"].forEach((key) => {
    if (changes[key]) changes[key] = normalizeAddress(changes[key]);
  });
  const order = await orderService.updateOrder(
    req.params.id,
    changes,
    req.user,
  );
  res.json({
    ...order,
    nextStatuses: orderService.NEXT_STATUSES[order.status],
  });
});

const bulkUpdateOrders = asyncHandler(async (req, res) => {
  const { ids, status } = req.body;
  const failed = [];
  for (const id of ids) {
    try {
      await orderService.updateOrder(id, { status }, req.user);
    } catch (error) {
      failed.push({ id, message: error.message });
    }
  }
  res.json({ updated: ids.length - failed.length, failed });
});

const addNote = asyncHandler(async (req, res) => {
  res.json(await orderService.addNote(req.params.id, req.body.text, req.user));
});

const refundOrder = asyncHandler(async (req, res) => {
  res.json(
    await orderService.recordRefund(
      req.params.id,
      req.body.amount,
      req.user,
      req.body.note,
    ),
  );
});

const cancelOrder = asyncHandler(async (req, res) => {
  res.json(
    orderService.forCustomer(
      await orderService.cancelByCustomer(req.params.id, req.user),
    ),
  );
});

module.exports = {
  trackOrder,
  listOrders,
  exportOrders,
  getOrder,
  quote,
  createOrder,
  updateOrder,
  bulkUpdateOrders,
  addNote,
  refundOrder,
  cancelOrder,
};
