const express = require("express");
const {
  getAllJournals,
  getJournal,
  getJournalBySlug,
  createJournal,
  updateJournal,
  deleteJournal,
} = require("../controllers/journalController");
const {
  protect,
  optionalProtect,
  can,
} = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const router = express.Router();

router.get("/", optionalProtect, getAllJournals);
router.get("/slug/:slug", optionalProtect, getJournalBySlug);
router.get("/:id", optionalProtect, getJournal);
router.post(
  "/",
  protect,
  can("content.manage"),
  imageUpload.single("coverImage"),
  createJournal,
);
router.put(
  "/:id",
  protect,
  can("content.manage"),
  imageUpload.single("coverImage"),
  updateJournal,
);
router.delete("/:id", protect, can("content.manage"), deleteJournal);

module.exports = router;
