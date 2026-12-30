const express = require("express");
const {
  createCheckoutSession,
  confirmOrder,
  createSslCommerzSession,
  verifySslCommerz,
} = require("../controllers/paymentController");
const { protect } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.use(protect);
router.post("/checkout", createCheckoutSession);
router.post("/confirm", confirmOrder);
router.post("/sslcommerz/checkout", createSslCommerzSession);
router.post("/sslcommerz/verify", verifySslCommerz);

module.exports = router;
