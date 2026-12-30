const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const User = require("../../models/userModel");
const Product = require("../../models/productModel");
const validate = require("../../middlewares/validate");
const { protect } = require("../../middlewares/authMiddleware");
const { objectId } = require("../../cms/schemas/common");
const { assertObjectId } = require("../../utils/query");

const router = express.Router();
router.use(protect);

const sendWishlist = async (userId, res) => {
  const user = await User.findById(userId)
    .select("wishlist")
    .populate({
      path: "wishlist",
      match: Product.publicFilter(),
      select: "name slug price compareAtPrice images category",
    })
    .lean();
  res.json({ items: user?.wishlist || [] });
};

router.get(
  "/",
  asyncHandler(async (req, res) => sendWishlist(req.user.id, res)),
);
// Adds one product, or merges a guest's saved list after they sign in
router.post(
  "/",
  validate(z.object({ productIds: z.array(objectId).min(1).max(200) })),
  asyncHandler(async (req, res) => {
    await User.updateOne(
      { _id: req.user.id },
      { $addToSet: { wishlist: { $each: req.body.productIds } } },
    );
    await sendWishlist(req.user.id, res);
  }),
);
router.delete(
  "/:productId",
  asyncHandler(async (req, res) => {
    await User.updateOne(
      { _id: req.user.id },
      { $pull: { wishlist: assertObjectId(req.params.productId) } },
    );
    await sendWishlist(req.user.id, res);
  }),
);

module.exports = router;
