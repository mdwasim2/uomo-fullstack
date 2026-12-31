const asyncHandler = require("express-async-handler");
const deliveryChargeService = require("../services/deliveryChargeService");

const getDeliveryCharge = asyncHandler(async (req, res) => {
  const result = await deliveryChargeService.getDeliveryCharge({
    city: req.query.city,
    district: req.query.district,
    area: req.query.area,
    subtotal: req.query.subtotal,
  });

  res.json(result);
});

const getDeliveryChargeSettings = asyncHandler(async (_req, res) => {
  const settings = await deliveryChargeService.getDeliveryChargeSettings();
  res.json(settings);
});

const updateDeliveryChargeSettings = asyncHandler(async (req, res) => {
  const settings = await deliveryChargeService.updateDeliveryChargeSettings(
    req.body,
    req.user?.id,
  );

  res.json({
    message: "Delivery charge settings updated successfully",
    settings,
  });
});

module.exports = {
  getDeliveryCharge,
  getDeliveryChargeSettings,
  updateDeliveryChargeSettings,
};
