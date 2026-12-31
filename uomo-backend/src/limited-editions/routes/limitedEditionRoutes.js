const express = require("express");
const {
  getAllLimitedEditions,
  getLimitedEdition,
  createLimitedEdition,
  updateLimitedEdition,
  deleteLimitedEdition,
} = require("../controllers/limitedEditionController");
const {
  protect,
  can,
  guardPublish,
} = require("../../middlewares/authMiddleware");

const Model = require("../../models/limitedEditionModel");

const router = express.Router();
const guard = guardPublish(Model);

router.get("/", getAllLimitedEditions);
router.get("/:id", getLimitedEdition);
router.post("/", protect, can("home.manage"), guard, createLimitedEdition);
router.put("/:id", protect, can("home.manage"), guard, updateLimitedEdition);
router.delete("/:id", protect, can("home.manage"), guard, deleteLimitedEdition);

module.exports = router;
