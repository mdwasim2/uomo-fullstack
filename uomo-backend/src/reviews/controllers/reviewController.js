const asyncHandler = require("express-async-handler");
const reviewService = require("../services/reviewService");

const clamp = (value, fallback, max) =>
  Math.min(Math.max(Math.floor(Number(value)) || fallback, 1), max);

const getProductReviews = asyncHandler(async (req, res) => {
  const result = await reviewService.listProductReviews(req.params.productId, {
    page: clamp(req.query.page, 1, 10000),
    limit: clamp(req.query.limit, 20, 100),
  });
  res.json(result);
});

const getRecentReviews = asyncHandler(async (req, res) => {
  const items = await reviewService.listRecentReviews(
    clamp(req.query.limit, 6, 20),
  );
  res.json({ items });
});

const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.saveReview(
    req.params.productId,
    req.user,
    req.body,
  );
  res.status(201).json(review);
});

module.exports = { getProductReviews, getRecentReviews, createReview };
