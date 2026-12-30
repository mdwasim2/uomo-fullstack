const express = require("express");
const {
  getAllCollectionSections,
  getCollectionSection,
  createCollectionSection,
  updateCollectionSection,
  deleteCollectionSection,
} = require("../controllers/collectionSectionController");
const { protect, can } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/", getAllCollectionSections);
router.get("/:id", getCollectionSection);
router.post("/", protect, can("content.manage"), createCollectionSection);
router.put("/:id", protect, can("content.manage"), updateCollectionSection);
router.delete("/:id", protect, can("content.manage"), deleteCollectionSection);

module.exports = router;
