const express = require("express");
const {
  submitContact,
  getContactMessages,
} = require("../controllers/contactController");
const { protect, admin } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.post("/", submitContact);
router.get("/", protect, admin, getContactMessages);

module.exports = router;
