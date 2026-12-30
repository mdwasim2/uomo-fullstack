const express = require("express");
const {
  getAllCollectionSections,
  getCollectionSection,
  createCollectionSection,
  updateCollectionSection,
  deleteCollectionSection,
} = require("../controllers/collectionSectionController");
const { protect, admin } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/", getAllCollectionSections);
router.get("/:id", getCollectionSection);
router.post("/", protect, admin, createCollectionSection);
router.put("/:id", protect, admin, updateCollectionSection);
router.delete("/:id", protect, admin, deleteCollectionSection);

module.exports = router;
