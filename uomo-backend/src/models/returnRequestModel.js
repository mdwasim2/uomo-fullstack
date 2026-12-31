const mongoose = require("mongoose");

const returnRequestSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    items: [
      {
        _id: false,
        orderItem: { type: mongoose.Schema.Types.ObjectId, required: true },
        productName: { type: String, default: "" },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true, min: 0 },
      },
    ],
    reason: {
      type: String,
      enum: [
        "wrong_size",
        "damaged",
        "not_as_described",
        "wrong_item",
        "changed_mind",
        "other",
      ],
      required: true,
    },
    details: { type: String, trim: true, default: "", maxlength: 1000 },
    status: {
      type: String,
      enum: ["requested", "approved", "rejected", "received", "refunded"],
      default: "requested",
      index: true,
    },
    refundAmount: { type: Number, default: 0, min: 0 },
    restocked: { type: Boolean, default: false },
    // Shown to the customer
    response: { type: String, trim: true, default: "", maxlength: 1000 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("ReturnRequest", returnRequestSchema);
