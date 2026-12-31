const express = require("express");
const {
  getAllSpringCollections,
  getSpringCollection,
  createSpringCollection,
  updateSpringCollection,
  deleteSpringCollection,
} = require("../controllers/springCollectionController");
const {
  protect,
  can,
  guardPublish,
} = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const Model = require("../../models/springCollectionModel");

const router = express.Router();
const guard = guardPublish(Model);

router.get("/", getAllSpringCollections);
router.get("/:id", getSpringCollection);
router.post(
  "/",
  protect,
  can("home.manage"),
  imageUpload.single("bgImage"),
  guard,
  createSpringCollection,
);
router.put(
  "/:id",
  protect,
  can("home.manage"),
  imageUpload.single("bgImage"),
  guard,
  updateSpringCollection,
);
router.delete(
  "/:id",
  protect,
  can("home.manage"),
  guard,
  deleteSpringCollection,
);

module.exports = router;
