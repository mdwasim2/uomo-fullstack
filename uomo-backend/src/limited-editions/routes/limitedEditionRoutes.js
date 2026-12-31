const express = require("express");
const {
  getAllLimitedEditions,
  getLimitedEdition,
  createLimitedEdition,
  updateLimitedEdition,
  deleteLimitedEdition,
} = require("../controllers/limitedEditionController");
const { protect, can } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/", getAllLimitedEditions);
router.get("/:id", getLimitedEdition);
router.post("/", protect, can("content.manage"), createLimitedEdition);
router.put("/:id", protect, can("content.manage"), updateLimitedEdition);
router.delete("/:id", protect, can("content.manage"), deleteLimitedEdition);

module.exports = router;
