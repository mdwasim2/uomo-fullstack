const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    images: [String],
    brand: { type: String, trim: true, default: "" },
    isWish: { type: Boolean, default: false },
    category: { type: String },
    subcategory: { type: String },
    specs: {
      ram: { type: String, default: "" },
      storage: { type: String, default: "" },
      processor: { type: String, default: "" },
      additional: { type: String, default: "" },
    },
    variants: [{ type: mongoose.Schema.Types.ObjectId, ref: "Variant" }],
    merchant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
