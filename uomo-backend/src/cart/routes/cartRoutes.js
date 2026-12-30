const express = require("express");
const {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clear,
} = require("../controllers/cartController");
const { protect } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/", getCart);
router.post("/", addItem);
router.put("/:productId", updateItem);
router.delete("/:productId", removeItem);
router.delete("/", clear);

module.exports = router;
