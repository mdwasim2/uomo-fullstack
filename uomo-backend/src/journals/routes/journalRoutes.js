const express = require("express");
const multer = require("multer");
const {
  getAllJournals,
  getJournal,
  getJournalBySlug,
  createJournal,
  updateJournal,
  deleteJournal,
} = require("../controllers/journalController");
const { protect, admin } = require("../../middlewares/authMiddleware");

const uploadMiddleware = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.get("/", getAllJournals);
router.get("/slug/:slug", getJournalBySlug);
router.get("/:id", getJournal);
router.post(
  "/",
  protect,
  admin,
  uploadMiddleware.single("coverImage"),
  createJournal,
);
router.put(
  "/:id",
  protect,
  admin,
  uploadMiddleware.single("coverImage"),
  updateJournal,
);
router.delete("/:id", protect, admin, deleteJournal);

module.exports = router;
