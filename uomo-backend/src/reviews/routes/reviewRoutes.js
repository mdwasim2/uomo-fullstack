const express = require("express");
const {
  getProductReviews,
  getRecentReviews,
  createReview,
} = require("../controllers/reviewController");
const { protect } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/recent", getRecentReviews);
router.get("/product/:productId", getProductReviews);
router.post("/product/:productId", protect, createReview);

module.exports = router;
