const express = require("express");
const {
  getAllBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner,
} = require("../controllers/bannerController");
const {
  protect,
  can,
  guardPublish,
} = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const Model = require("../../models/bannerModel");

const router = express.Router();
const guard = guardPublish(Model);

router.get("/", getAllBanners);
router.get("/:id", getBanner);
router.post(
  "/",
  protect,
  can("home.manage"),
  imageUpload.single("bgImage"),
  guard,
  createBanner,
);
router.put(
  "/:id",
  protect,
  can("home.manage"),
  imageUpload.single("bgImage"),
  guard,
  updateBanner,
);
router.delete("/:id", protect, can("home.manage"), guard, deleteBanner);

module.exports = router;
