const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  productName: { type: String, default: "" },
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
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "paid", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["bank", "check", "cod", "paypal", "card", "other"],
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

module.exports = mongoose.model("Order", orderSchema);
