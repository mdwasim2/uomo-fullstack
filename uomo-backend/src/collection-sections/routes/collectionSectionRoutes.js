const express = require("express");
const {
  getAllCollectionSections,
  getCollectionSection,
  createCollectionSection,
  updateCollectionSection,
  deleteCollectionSection,
} = require("../controllers/collectionSectionController");
const {
  protect,
  can,
  guardPublish,
} = require("../../middlewares/authMiddleware");

const Model = require("../../models/collectionSectionModel");

const router = express.Router();
const guard = guardPublish(Model);

router.get("/", getAllCollectionSections);
router.get("/:id", getCollectionSection);
router.post(
  "/",
  protect,
  can("content.manage"),
  guard,
  createCollectionSection,
);
router.put(
  "/:id",
  protect,
  can("content.manage"),
  guard,
  updateCollectionSection,
);
router.delete(
  "/:id",
  protect,
  can("content.manage"),
  guard,
  deleteCollectionSection,
);

module.exports = router;
