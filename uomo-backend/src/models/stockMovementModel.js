const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    variant: { type: mongoose.Schema.Types.ObjectId, ref: "Variant" },
    change: { type: Number, required: true },
    stockAfter: { type: Number, required: true },
    reason: {
      type: String,
      enum: [
        "sale",
        "cancellation",
        "return",
        "restock",
        "correction",
        "damaged",
        "import",
      ],
      required: true,
    },
    note: { type: String, trim: true, default: "" },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

module.exports = mongoose.model("StockMovement", stockMovementSchema);
