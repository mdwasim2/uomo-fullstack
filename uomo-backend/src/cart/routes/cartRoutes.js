const express = require("express");
const {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clear,
  listIncomplete,
} = require("../controllers/cartController");
const { protect, can } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/", getCart);
router.get("/incomplete", can("orders.view"), listIncomplete);
router.post("/", addItem);
router.put("/:productId", updateItem);
router.delete("/:productId", removeItem);
router.delete("/", clear);

module.exports = router;
