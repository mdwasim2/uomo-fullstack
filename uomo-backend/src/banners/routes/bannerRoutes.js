const express = require("express");
const {
  getAllBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner,
} = require("../controllers/bannerController");
const { protect, can } = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const router = express.Router();

router.get("/", getAllBanners);
router.get("/:id", getBanner);
router.post(
  "/",
  protect,
  can("content.manage"),
  imageUpload.single("bgImage"),
  createBanner,
);
router.put(
  "/:id",
  protect,
  can("content.manage"),
  imageUpload.single("bgImage"),
  updateBanner,
);
router.delete("/:id", protect, can("content.manage"), deleteBanner);

module.exports = router;
