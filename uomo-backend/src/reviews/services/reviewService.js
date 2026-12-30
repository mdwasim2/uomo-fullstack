const mongoose = require("mongoose");
const Review = require("../../models/reviewModel");
const Product = require("../../models/productModel");
const Order = require("../../models/orderModel");
const httpError = require("../../utils/httpError");

const assertProductExists = async (productId) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw httpError(400, "Invalid product id");
  }
  if (!(await Product.exists({ _id: productId }))) {
    throw httpError(404, "Product not found");
  }
};

const listProductReviews = async (productId, { page, limit }) => {
  await assertProductExists(productId);

  const [items, stats] = await Promise.all([
    Review.find({ product: productId })
      .select("-user")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId) } },
      { $group: { _id: null, total: { $sum: 1 }, avg: { $avg: "$rating" } } },
    ]),
  ]);

  return {
    items,
    total: stats[0]?.total || 0,
    averageRating: stats[0] ? Math.round(stats[0].avg * 10) / 10 : 0,
    page,
    limit,
  };
};

const listRecentReviews = async (limit) =>
  Review.find({ rating: { $gte: 4 } })
    .select("-user")
    .populate("product", "name slug images")
    .sort("-createdAt")
    .limit(limit)
    .lean();

const saveReview = async (productId, user, { rating, comment }) => {
  const numericRating = Number(rating);
  const text = typeof comment === "string" ? comment.trim() : "";

  if (
    !Number.isInteger(numericRating) ||
    numericRating < 1 ||
    numericRating > 5
  ) {
    throw httpError(400, "Rating must be a whole number from 1 to 5");
  }
  if (!text) throw httpError(400, "Review text is required");
  if (text.length > 2000) {
    throw httpError(400, "Review must be 2000 characters or fewer");
  }

  await assertProductExists(productId);

  const purchased = await Order.exists({
    user: user.id,
    "items.product": productId,
    status: { $ne: "cancelled" },
  });

  const review = await Review.findOneAndUpdate(
    { product: productId, user: user.id },
    {
      reviewerName: user.name,
      rating: numericRating,
      comment: text,
      isVerifiedPurchase: Boolean(purchased),
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();

  delete review.user;
  return review;
};

module.exports = { listProductReviews, listRecentReviews, saveReview };
