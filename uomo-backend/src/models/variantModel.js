const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    sku: { type: String, trim: true },
    price: { type: Number, min: 0, default: 0 },
    stock: { type: Number, min: 0, default: 0 },
    images: [String],
    isActive: { type: Boolean, default: true },
    color: { type: String, trim: true },
    size: { type: String, trim: true },
    attributes: {
      type: Map,
      of: String,
      default: {},
    },
  },
  { timestamps: true },
);

variantSchema.index({ product: 1 });

module.exports = mongoose.model("Variant", variantSchema);
