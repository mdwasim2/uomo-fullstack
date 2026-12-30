const express = require("express");
const {
  getDeliveryCharge,
  getDeliveryChargeSettings,
  updateDeliveryChargeSettings,
} = require("../controllers/deliveryChargeController");
const { protect, admin } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/", getDeliveryCharge);
router.get("/settings", protect, admin, getDeliveryChargeSettings);
router.put("/settings", protect, admin, updateDeliveryChargeSettings);

module.exports = router;
