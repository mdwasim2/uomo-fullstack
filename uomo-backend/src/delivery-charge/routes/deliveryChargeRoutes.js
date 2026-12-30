const express = require("express");
const {
  getDeliveryCharge,
  getDeliveryChargeSettings,
  updateDeliveryChargeSettings,
} = require("../controllers/deliveryChargeController");
const { protect, can } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/", getDeliveryCharge);
router.get(
  "/settings",
  protect,
  can("settings.manage"),
  getDeliveryChargeSettings,
);
router.put(
  "/settings",
  protect,
  can("settings.manage"),
  updateDeliveryChargeSettings,
);

module.exports = router;
