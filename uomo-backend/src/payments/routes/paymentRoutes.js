const express = require("express");
const c = require("../controllers/paymentController");
const {
  protect,
  can,
  optionalProtect,
} = require("../../middlewares/authMiddleware");
const { orderLimiter } = require("../../middlewares/security");

const router = express.Router();

router.get("/", protect, can("orders.view"), c.listPayments);

router.post(
  "/sslcommerz/checkout",
  orderLimiter,
  optionalProtect,
  c.startSslCommerz,
);
router.post("/sslcommerz/success", c.returnFromSslCommerz("success"));
router.post("/sslcommerz/fail", c.returnFromSslCommerz("failed"));
router.post("/sslcommerz/cancel", c.returnFromSslCommerz("cancelled"));
router.post("/sslcommerz/ipn", c.sslCommerzIpn);

module.exports = router;
