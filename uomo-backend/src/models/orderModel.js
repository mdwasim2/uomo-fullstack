const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  productName: { type: String, default: "" },
  image: { type: String, default: "" },
  variantId: { type: String, default: "" },
  color: { type: String, default: "" },
  size: { type: String, default: "" },
  sku: { type: String, default: "" },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 },
});

const addressSchema = new mongoose.Schema(
  {
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    company: { type: String, default: "" },
    country: { type: String, default: "" },
    streetAddress: { type: String, default: "" },
    streetAddress2: { type: String, default: "" },
    city: { type: String, default: "" },
    province: { type: String, default: "" },
    postcode: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    formatted: { type: String, default: "" },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    customerType: {
      type: String,
      enum: ["registered", "guest"],
      default: "registered",
    },
    guestCustomer: {
      firstName: { type: String, default: "" },
      lastName: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
    },
    items: [orderItemSchema],
    subtotal: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: "" },
    total: { type: Number, required: true, min: 0 },
    // "paid" is kept for orders placed before "processing" existed
    status: {
      type: String,
      enum: [
        "pending",
        "paid",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "returned",
      ],
      default: "pending",
    },
    // Set once stock has been taken, so older orders are never restocked
    stockReserved: { type: Boolean, default: false },
    courier: { type: String, trim: true, default: "" },
    trackingNumber: { type: String, trim: true, default: "" },
    trackingUrl: { type: String, trim: true, default: "" },
    paymentReference: { type: String, trim: true, default: "" },
    paidAt: { type: Date },
    refundedAmount: { type: Number, default: 0, min: 0 },
    // Staff only
    internalNotes: [
      {
        text: { type: String, required: true, trim: true },
        userName: { type: String, default: "" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    timeline: [
      {
        _id: false,
        event: { type: String, required: true },
        userName: { type: String, default: "" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "partially_refunded", "refunded"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: [
        "bank",
        "check",
        "cod",
        "paypal",
        "card",
        "sslcommerz",
        "bkash",
        "nagad",
        "other",
      ],
      default: "cod",
    },
    orderNotes: { type: String, default: "" },
    deliveryCharge: { type: Number, default: 0, min: 0 },
    deliveryZone: {
      type: String,
      enum: ["inside_dhaka", "outside_dhaka"],
      default: "outside_dhaka",
    },
    billingAddress: {
      type: addressSchema,
      required: true,
    },
    shippingAddressDetails: {
      type: addressSchema,
      required: true,
    },
    shipToDifferentAddress: {
      type: Boolean,
      default: false,
    },
    shippingAddress: { type: String, required: true },
  },
  { timestamps: true },
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ "items.product": 1 });
orderSchema.index({ "billingAddress.email": 1 });

module.exports = mongoose.model("Order", orderSchema);
