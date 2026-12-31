const axios = require("axios");
const orderService = require("../../orders/services/orderService");
const { notify } = require("../../notifications/services/notificationService");
const httpError = require("../../utils/httpError");

const baseUrl = () =>
  process.env.SSLCOMMERZ_BASE_URL ||
  (process.env.SSLCOMMERZ_SANDBOX === "false"
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com");

const apiUrl = () =>
  (
    process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 5000}`
  ).replace(/\/$/, "");

const isConfigured = () =>
  Boolean(
    process.env.SSLCOMMERZ_STORE_ID &&
    process.env.SSLCOMMERZ_STORE_PASSWORD &&
    !/^your_/.test(process.env.SSLCOMMERZ_STORE_ID),
  );

/** Start a hosted payment for an order that already exists. */
const createSession = async (order) => {
  if (!isConfigured()) {
    throw httpError(503, "Online payment is not available right now");
  }
  const customer = order.billingAddress;
  const callback = `${apiUrl()}/api/payments/sslcommerz`;
  const body = new URLSearchParams({
    store_id: process.env.SSLCOMMERZ_STORE_ID,
    store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD,
    total_amount: order.total.toFixed(2),
    currency: "BDT",
    tran_id: String(order._id),
    success_url: `${callback}/success`,
    fail_url: `${callback}/fail`,
    cancel_url: `${callback}/cancel`,
    ipn_url: `${callback}/ipn`,
    product_name: `Order ${orderService.orderNumber(order)}`,
    product_category: "Fashion",
    product_profile: "physical-goods",
    shipping_method: "Courier",
    num_of_item: String(order.items.length),
    cus_name: orderService.customerName(order),
    cus_email: customer.email || "not-provided@example.com",
    cus_add1: customer.streetAddress,
    cus_city: customer.city || customer.province,
    cus_postcode: customer.postcode || "1000",
    cus_country: "Bangladesh",
    cus_phone: customer.phone,
    ship_name: orderService.customerName(order),
    ship_add1: order.shippingAddressDetails.streetAddress,
    ship_city:
      order.shippingAddressDetails.city ||
      order.shippingAddressDetails.province,
    ship_postcode: order.shippingAddressDetails.postcode || "1000",
    ship_country: "Bangladesh",
  });

  const { data } = await axios.post(`${baseUrl()}/gwprocess/v4/api.php`, body, {
    timeout: 20000,
  });
  if (!data?.GatewayPageURL) {
    console.error("SSLCommerz session failed:", data?.failedreason);
    throw httpError(502, "The payment page could not be opened. Try again.");
  }
  return data.GatewayPageURL;
};

/**
 * The callback itself proves nothing, since anyone can post to it. Ask
 * SSLCommerz about the validation id, then check order, amount and currency.
 */
const confirmPayment = async (valId) => {
  if (!isConfigured() || !/^[\w-]{4,80}$/.test(String(valId || "")))
    return null;
  const { data } = await axios.get(
    `${baseUrl()}/validator/api/validationserverAPI.php`,
    {
      params: {
        val_id: valId,
        store_id: process.env.SSLCOMMERZ_STORE_ID,
        store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD,
        format: "json",
      },
      timeout: 20000,
    },
  );
  if (!["VALID", "VALIDATED"].includes(data?.status)) return null;

  const order = await orderService.getOrderById(data.tran_id);
  if (
    !order ||
    data.currency_type !== "BDT" ||
    Math.abs(Number(data.currency_amount) - order.total) > 0.01
  ) {
    console.error("SSLCommerz payment does not match an order:", data?.tran_id);
    return null;
  }

  const paid = await orderService.markPaid(
    order._id,
    String(data.bank_tran_id || valId),
  );
  if (paid) {
    await notify({
      type: "payment",
      title: `Payment received for ${orderService.orderNumber(order)}`,
      body: `৳${order.total.toLocaleString("en-US")} by card or mobile banking`,
      link: `/orders/${order._id}`,
      permission: "orders.view",
    });
    if (order.status === "cancelled") {
      await notify({
        type: "payment",
        title: `Refund needed for ${orderService.orderNumber(order)}`,
        body: "This order was cancelled before the payment arrived",
        link: `/orders/${order._id}`,
        permission: "orders.view",
      });
    }
  }
  return order;
};

module.exports = { isConfigured, createSession, confirmPayment };
