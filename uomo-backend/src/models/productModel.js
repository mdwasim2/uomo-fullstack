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
    // What the customer pays. During a sale, compareAtPrice holds the regular price.
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0, default: 0 },
    // Never sent to the storefront; selected explicitly for staff who may see it
    costPrice: { type: Number, min: 0, default: 0, select: false },
    sku: { type: String, trim: true, default: "" },
    barcode: { type: String, trim: true, default: "" },
    trackInventory: { type: Boolean, default: true },
    lowStockThreshold: { type: Number, min: 0, default: 5 },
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
    // Merchant products stay inactive until an admin approves them
    isActive: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
    },
    isFeatured: { type: Boolean, default: false },
    tags: [{ type: String, trim: true }],
    attributes: [
      {
        _id: false,
        name: { type: String, trim: true, required: true },
        value: { type: String, trim: true, default: "" },
      },
    ],
    relatedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    seo: {
      title: { type: String, trim: true, default: "" },
      description: { type: String, trim: true, default: "" },
    },
    // Kept in step with the Review collection
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

productSchema.index({ createdAt: -1 });
productSchema.index({ category: 1, createdAt: -1 });
productSchema.index({ merchant: 1 });
productSchema.index({ sku: 1 });

/**
 * Products shoppers may see. Written with $ne because products saved before
 * `status` existed do not have the field.
 */
productSchema.statics.publicFilter = () => ({
  isActive: { $ne: false },
  status: { $ne: "draft" },
});

module.exports = mongoose.model("Product", productSchema);
