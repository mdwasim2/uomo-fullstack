const asyncHandler = require("express-async-handler");
const axios = require("axios");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const cartService = require("../../cart/services/cartService");
const orderService = require("../../orders/services/orderService");

const sslBaseUrl =
  process.env.SSLCOMMERZ_SANDBOX === "false"
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";

const buildAddressFromString = (shippingAddress = "") => ({
  firstName: "",
  lastName: "",
  company: "",
  country: "",
  streetAddress: String(shippingAddress || ""),
  streetAddress2: "",
  city: "",
  province: "",
  postcode: "",
  phone: "",
  email: "",
  formatted: String(shippingAddress || ""),
});

const createCheckoutSession = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethodType = "card" } = req.body;

  if (!items || !items.length || !shippingAddress) {
    res.status(400);
    throw new Error("items and shippingAddress are required");
  }

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(total * 100),
    currency: process.env.CURRENCY || "usd",
    payment_method_types: [paymentMethodType],
    metadata: {
      userId: req.user.id,
      orderItems: JSON.stringify(items),
    },
  });

  res.status(201).json({ clientSecret: paymentIntent.client_secret });
});

const confirmOrder = asyncHandler(async (req, res) => {
  const { paymentIntentId, items, shippingAddress } = req.body;

  if (!paymentIntentId || !items?.length || !shippingAddress) {
    res.status(400);
    throw new Error("paymentIntentId, items and shippingAddress are required");
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  if (paymentIntent.status !== "succeeded") {
    res.status(400);
    throw new Error("Payment not completed");
  }

  const order = await orderService.createOrder({
    user: req.user.id,
    items,
    total: paymentIntent.amount / 100,
    billingAddress: buildAddressFromString(shippingAddress),
    shippingAddressDetails: buildAddressFromString(shippingAddress),
    shipToDifferentAddress: false,
    shippingAddress,
    status: "paid",
  });

  await cartService.clearCart(req.user.id);

  res.status(201).json(order);
});

const createSslCommerzSession = asyncHandler(async (req, res) => {
  const { items, shippingAddress, customer } = req.body;

  if (!items || !items.length || !shippingAddress || !customer) {
    res.status(400);
    throw new Error("items, shippingAddress and customer are required");
  }

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const order = await orderService.createOrder({
    user: req.user.id,
    items,
    total,
    billingAddress: buildAddressFromString(shippingAddress),
    shippingAddressDetails: buildAddressFromString(shippingAddress),
    shipToDifferentAddress: false,
    shippingAddress,
    status: "pending",
  });

  const payload = {
    store_id: process.env.SSLCOMMERZ_STORE_ID,
    store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD,
    total_amount: total,
    currency: process.env.CURRENCY || "USD",
    tran_id: order._id.toString(),
    success_url:
      process.env.SSLCOMMERZ_SUCCESS_URL ||
      "http://localhost:5000/api/payments/sslcommerz/success",
    fail_url:
      process.env.SSLCOMMERZ_FAIL_URL ||
      "http://localhost:5000/api/payments/sslcommerz/fail",
    cancel_url:
      process.env.SSLCOMMERZ_CANCEL_URL ||
      "http://localhost:5000/api/payments/sslcommerz/cancel",
    ipn_url:
      process.env.SSLCOMMERZ_IPN_URL ||
      "http://localhost:5000/api/payments/sslcommerz/ipn",
    product_name: process.env.SSLCOMMERZ_PRODUCT_NAME || "Order Payment",
    product_category: process.env.SSLCOMMERZ_PRODUCT_CATEGORY || "Ecommerce",
    product_profile: process.env.SSLCOMMERZ_PRODUCT_PROFILE || "general",
    cus_name: customer.name,
    cus_email: customer.email,
    cus_add1: customer.address || shippingAddress,
    cus_city: customer.city || "",
    cus_country: customer.country || "",
    cus_phone: customer.phone || "",
    value_a: req.user.id,
  };

  const response = await axios.post(
    `${sslBaseUrl}/gwprocess/v4/api.php`,
    payload,
  );

  if (response.data && response.data.GatewayPageURL) {
    res
      .status(201)
      .json({ gatewayUrl: response.data.GatewayPageURL, orderId: order._id });
  } else {
    res.status(500);
    throw new Error("SSLCommerz session creation failed");
  }
});

const verifySslCommerz = asyncHandler(async (req, res) => {
  const { val_id, tran_id } = req.body;

  if (!val_id || !tran_id) {
    res.status(400);
    throw new Error("val_id and tran_id are required");
  }

  const url = `${sslBaseUrl}/validator/api/merchantTransIDvalidationAPI.php?tran_id=${encodeURIComponent(
    tran_id,
  )}&store_id=${process.env.SSLCOMMERZ_STORE_ID}&store_passwd=${process.env.SSLCOMMERZ_STORE_PASSWORD}`;

  const result = await axios.get(url);

  if (result.data && result.data.status === "VALID") {
    await orderService.updateOrder(tran_id, { status: "paid" });
    await cartService.clearCart(req.user.id);
    res.json({
      message: "Payment verified and order updated",
      data: result.data,
    });
  } else {
    res.status(400);
    throw new Error("SSLCommerz payment validation failed");
  }
});

module.exports = {
  createCheckoutSession,
  confirmOrder,
  createSslCommerzSession,
  verifySslCommerz,
};
