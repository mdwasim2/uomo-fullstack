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
  guardPublish,
} = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const Model = require("../../models/journalModel");

const router = express.Router();
const guard = guardPublish(Model);

router.get("/", optionalProtect, getAllJournals);
router.get("/slug/:slug", optionalProtect, getJournalBySlug);
router.get("/:id", optionalProtect, getJournal);
router.post(
  "/",
  protect,
  can("content.manage"),
  imageUpload.single("coverImage"),
  guard,
  createJournal,
);
router.put(
  "/:id",
  protect,
  can("content.manage"),
  imageUpload.single("coverImage"),
  guard,
  updateJournal,
);
router.delete("/:id", protect, can("content.manage"), guard, deleteJournal);

module.exports = router;
