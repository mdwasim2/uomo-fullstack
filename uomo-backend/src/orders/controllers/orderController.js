const asyncHandler = require("express-async-handler");
const orderService = require("../services/orderService");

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
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.user?.role !== "admin") {
    filter.user = req.user.id;
  }
  if (req.query.status) filter.status = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

  const result = await orderService.listOrders(filter, params);
  res.json(result);
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  const ownerId = String(order.user?._id || order.user || "");
  if (req.user.role !== "admin" && ownerId !== String(req.user.id)) {
    res.status(404);
    throw new Error("Order not found");
  }
  res.json(order);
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
    items: order.items.map((item) => ({
      name: item.product?.name || item.productName || "Product",
      quantity: item.quantity,
      price: item.price,
      color: item.color,
      size: item.size,
    })),
  });
});

const cartService = require("../../cart/services/cartService");

const createOrder = asyncHandler(async (req, res) => {
  const {
    items,
    total,
    shippingAddress,
    billingAddress,
    shippingAddressDetails,
    shipToDifferentAddress,
    paymentMethod,
    paymentStatus,
    orderNotes,
    deliveryCharge,
    deliveryZone,
    customerType,
    guestCustomer,
  } = req.body;

  if (!items?.length || !total) {
    res.status(400);
    throw new Error("Invalid order payload");
  }

  const normalizedBillingAddress = normalizeAddress(billingAddress);
  const normalizedShippingAddress = normalizeAddress(
    shippingAddressDetails || billingAddress,
  );

  if (!hasRequiredAddressFields(normalizedBillingAddress)) {
    res.status(400);
    throw new Error("Billing address is required");
  }

  if (!hasRequiredAddressFields(normalizedShippingAddress)) {
    res.status(400);
    throw new Error("Shipping address is required");
  }

  const shippingAddressText =
    String(shippingAddress || "").trim() || normalizedShippingAddress.formatted;

  const isGuestOrder = !req.user?.id;

  if (isGuestOrder) {
    const guestFirstName = String(guestCustomer?.firstName || "").trim();
    const guestPhone = String(guestCustomer?.phone || "").trim();

    if (!guestFirstName || !guestPhone) {
      res.status(400);
      throw new Error("Guest firstName and phone are required");
    }
  }

  const order = await orderService.createOrder({
    user: req.user?.id,
    customerType: isGuestOrder
      ? "guest"
      : customerType === "guest"
        ? "guest"
        : "registered",
    guestCustomer: isGuestOrder
      ? {
          firstName: String(guestCustomer?.firstName || ""),
          lastName: String(guestCustomer?.lastName || ""),
          email: String(guestCustomer?.email || ""),
          phone: String(guestCustomer?.phone || ""),
        }
      : undefined,
    items,
    total,
    billingAddress: normalizedBillingAddress,
    shippingAddressDetails: normalizedShippingAddress,
    shipToDifferentAddress: Boolean(shipToDifferentAddress),
    shippingAddress: shippingAddressText,
    paymentMethod,
    paymentStatus,
    orderNotes,
    deliveryCharge,
    deliveryZone,
  });

  if (req.user?.id) {
    await cartService.clearCart(req.user.id);
  }
  res.status(201).json(order);
});

const updateOrder = asyncHandler(async (req, res) => {
  const allowedFields = [
    "status",
    "paymentStatus",
    "paymentMethod",
    "orderNotes",
    "deliveryCharge",
    "deliveryZone",
    "billingAddress",
    "shippingAddressDetails",
    "shipToDifferentAddress",
    "shippingAddress",
  ];

  const payload = Object.fromEntries(
    Object.entries(req.body || {}).filter(([key]) =>
      allowedFields.includes(key),
    ),
  );

  const order = await orderService.updateOrder(req.params.id, payload);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  res.json(order);
});

module.exports = { trackOrder, listOrders, getOrder, createOrder, updateOrder };
