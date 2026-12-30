const express = require("express");
const multer = require("multer");
const {
  getAllSpringCollections,
  getSpringCollection,
  createSpringCollection,
  updateSpringCollection,
  deleteSpringCollection,
} = require("../controllers/springCollectionController");
const { protect, admin } = require("../../middlewares/authMiddleware");

const uploadMiddleware = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.get("/", getAllSpringCollections);
router.get("/:id", getSpringCollection);
router.post(
  "/",
  protect,
  admin,
  uploadMiddleware.single("bgImage"),
  createSpringCollection,
);
router.put(
  "/:id",
  protect,
  admin,
  uploadMiddleware.single("bgImage"),
  updateSpringCollection,
);
router.delete("/:id", protect, admin, deleteSpringCollection);

module.exports = router;
