const mongoose = require("mongoose");
const Review = require("../../models/reviewModel");
const Product = require("../../models/productModel");
const Order = require("../../models/orderModel");
const httpError = require("../../utils/httpError");
const { contains } = require("../../utils/query");
const { notify } = require("../../notifications/services/notificationService");

/** Copy the average onto the product, where cards and sorting read it. */
const refreshRating = async (productId) => {
  const [stats] = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(String(productId)),
        isHidden: { $ne: true },
      },
    },
    { $group: { _id: null, total: { $sum: 1 }, avg: { $avg: "$rating" } } },
  ]);
  await Product.updateOne(
    { _id: productId },
    {
      rating: stats ? Math.round(stats.avg * 10) / 10 : 0,
      reviewCount: stats?.total || 0,
    },
  );
};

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
    Review.find({ product: productId, isHidden: { $ne: true } })
      .select("-user")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Review.aggregate([
      {
        $match: {
          product: new mongoose.Types.ObjectId(productId),
          isHidden: { $ne: true },
        },
      },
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
  Review.find({ rating: { $gte: 4 }, isHidden: { $ne: true } })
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
    {
      returnDocument: "after",
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).lean();

  await refreshRating(productId);
  await notify({
    type: "review",
    title: `${numericRating}-star review from ${user.name}`,
    body: text.slice(0, 120),
    link: `/reviews?open=${review._id}`,
    permission: "reviews.manage",
  });

  delete review.user;
  return review;
};

const listAllReviews = async (
  { search, rating, state },
  { page, limit, skip, sort },
) => {
  const filter = {};
  if (search) {
    filter.$or = [
      { reviewerName: contains(search) },
      { comment: contains(search) },
    ];
  }
  if (Number(rating)) filter.rating = Number(rating);
  if (state === "hidden") filter.isHidden = true;
  if (state === "unanswered") filter.reply = { $in: ["", null] };
  if (state === "featured") filter.isFeatured = true;
  const [items, total] = await Promise.all([
    Review.find(filter)
      .populate("product", "name slug images")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

const moderateReview = async (id, { isHidden, isFeatured, reply }) => {
  const set = {};
  if (isHidden !== undefined) set.isHidden = isHidden;
  if (isFeatured !== undefined) set.isFeatured = isFeatured;
  if (reply !== undefined) {
    set.reply = reply;
    set.repliedAt = reply ? new Date() : null;
  }
  const review = await Review.findByIdAndUpdate(id, set, {
    returnDocument: "after",
  })
    .populate("product", "name slug images")
    .lean();
  if (!review) throw httpError(404, "Review not found");
  if (isHidden !== undefined && review.product) {
    await refreshRating(review.product._id);
  }
  return review;
};

const deleteReview = async (id) => {
  const review = await Review.findByIdAndDelete(id);
  if (!review) throw httpError(404, "Review not found");
  await refreshRating(review.product);
};

module.exports = {
  listProductReviews,
  listRecentReviews,
  saveReview,
  listAllReviews,
  moderateReview,
  deleteReview,
};
