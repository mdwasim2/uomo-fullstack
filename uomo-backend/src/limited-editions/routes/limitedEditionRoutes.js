const express = require("express");
const {
  getAllLimitedEditions,
  getLimitedEdition,
  createLimitedEdition,
  updateLimitedEdition,
  deleteLimitedEdition,
} = require("../controllers/limitedEditionController");
const { protect, admin } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/", getAllLimitedEditions);
router.get("/:id", getLimitedEdition);
router.post("/", protect, admin, createLimitedEdition);
router.put("/:id", protect, admin, updateLimitedEdition);
router.delete("/:id", protect, admin, deleteLimitedEdition);

module.exports = router;
