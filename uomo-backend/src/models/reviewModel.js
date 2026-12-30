const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviewerName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 2000 },
    // True when the reviewer has an order containing the product
    isVerifiedPurchase: { type: Boolean, default: false },
    // Hidden reviews stay in the dashboard but leave the storefront and rating
    isHidden: { type: Boolean, default: false },
    // Shown in the homepage reviews section
    isFeatured: { type: Boolean, default: false },
    reply: { type: String, trim: true, default: "", maxlength: 1000 },
    repliedAt: { type: Date },
  },
  { timestamps: true },
);

// One review per customer per product; posting again updates it
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
