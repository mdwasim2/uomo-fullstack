const express = require("express");
const {
  listOrders,
  getOrder,
  createOrder,
  updateOrder,
} = require("../controllers/orderController");
const {
  protect,
  admin,
  optionalProtect,
} = require("../../middlewares/authMiddleware");

const router = express.Router();

router.get("/", protect, listOrders);
router.get("/:id", protect, getOrder);
router.post("/", optionalProtect, createOrder);
router.put("/:id", protect, admin, updateOrder);

module.exports = router;
