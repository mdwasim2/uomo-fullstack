const express = require("express");
const multer = require("multer");
const {
  getAllBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner,
} = require("../controllers/bannerController");
const { protect, admin } = require("../../middlewares/authMiddleware");

const uploadMiddleware = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.get("/", getAllBanners);
router.get("/:id", getBanner);
router.post(
  "/",
  protect,
  admin,
  uploadMiddleware.single("bgImage"),
  createBanner,
);
router.put(
  "/:id",
  protect,
  admin,
  uploadMiddleware.single("bgImage"),
  updateBanner,
);
router.delete("/:id", protect, admin, deleteBanner);

module.exports = router;
