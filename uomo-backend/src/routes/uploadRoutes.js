const express = require("express");
const multer = require("multer");
const { upload, deleteImage } = require("../utils/imageController");
const { protect, merchantOrAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();
const uploadMiddleware = multer({ storage: multer.memoryStorage() });

// Admin/merchant or authorized users can use this endpoint.
router.post(
  "/",
  protect,
  merchantOrAdmin,
  uploadMiddleware.single("image"),
  upload,
);
router.delete("/", protect, merchantOrAdmin, deleteImage);

module.exports = router;
