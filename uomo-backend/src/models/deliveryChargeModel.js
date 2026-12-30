const mongoose = require("mongoose");

const deliveryChargeSchema = new mongoose.Schema(
  {
    insideDhakaAmount: {
      type: Number,
      required: true,
      min: 0,
      default: Number(process.env.INSIDE_DHAKA_CHARGE || 60),
    },
    outsideDhakaAmount: {
      type: Number,
      required: true,
      min: 0,
      default: Number(process.env.OUTSIDE_DHAKA_CHARGE || 120),
    },
    insideDhakaLabel: {
      type: String,
      trim: true,
      default: "Inside Dhaka",
    },
    outsideDhakaLabel: {
      type: String,
      trim: true,
      default: "Outside Dhaka",
    },
    // Orders at or above this subtotal ship free; 0 turns it off
    freeShippingThreshold: { type: Number, min: 0, default: 0 },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: "BDT",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("DeliveryCharge", deliveryChargeSchema);
