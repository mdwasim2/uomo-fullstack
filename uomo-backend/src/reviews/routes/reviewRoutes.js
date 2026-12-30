const express = require("express");
const { z } = require("zod");
const {
  getProductReviews,
  getRecentReviews,
  createReview,
  getAllReviews,
  moderateReview,
  deleteReview,
} = require("../controllers/reviewController");
const validate = require("../../middlewares/validate");
const { protect, can } = require("../../middlewares/authMiddleware");
const { formLimiter } = require("../../middlewares/security");

const router = express.Router();
const moderate = [protect, can("reviews.manage")];

router.get("/recent", getRecentReviews);
router.get("/product/:productId", getProductReviews);
router.post("/product/:productId", protect, formLimiter, createReview);

router.get("/", moderate, getAllReviews);
router.put(
  "/:id",
  moderate,
  validate(
    z.object({
      isHidden: z.boolean().optional(),
      isFeatured: z.boolean().optional(),
      reply: z.string().trim().max(1000).optional(),
    }),
  ),
  moderateReview,
);
router.delete("/:id", moderate, deleteReview);

module.exports = router;
