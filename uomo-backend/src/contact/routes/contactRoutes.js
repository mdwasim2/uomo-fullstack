const express = require("express");
const { z } = require("zod");
const validate = require("../../middlewares/validate");
const {
  submitContact,
  getContactMessages,
  updateContactMessage,
  deleteContactMessage,
} = require("../controllers/contactController");
const { protect, can } = require("../../middlewares/authMiddleware");

const { formLimiter } = require("../../middlewares/security");

const router = express.Router();

router.post("/", formLimiter, submitContact);
router.get("/", protect, can("messages.manage"), getContactMessages);

router.put(
  "/:id",
  protect,
  can("messages.manage"),
  validate(
    z.object({ status: z.enum(["new", "read", "replied", "archived"]) }),
  ),
  updateContactMessage,
);
router.delete("/:id", protect, can("messages.manage"), deleteContactMessage);

module.exports = router;
