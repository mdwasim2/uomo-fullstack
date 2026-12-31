const express = require("express");
const {
  getAllSpringCollections,
  getSpringCollection,
  createSpringCollection,
  updateSpringCollection,
  deleteSpringCollection,
} = require("../controllers/springCollectionController");
const { protect, can } = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const router = express.Router();

router.get("/", getAllSpringCollections);
router.get("/:id", getSpringCollection);
router.post(
  "/",
  protect,
  can("content.manage"),
  imageUpload.single("bgImage"),
  createSpringCollection,
);
router.put(
  "/:id",
  protect,
  can("content.manage"),
  imageUpload.single("bgImage"),
  updateSpringCollection,
);
router.delete("/:id", protect, can("content.manage"), deleteSpringCollection);

module.exports = router;
