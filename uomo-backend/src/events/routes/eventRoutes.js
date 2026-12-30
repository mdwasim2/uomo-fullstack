const express = require("express");
const {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");
const {
  protect,
  merchantOrAdmin,
} = require("../../middlewares/authMiddleware");

const router = express.Router();

router.use(protect, merchantOrAdmin);

router.get("/", getEvents);
router.get("/:id", getEvent);
router.post("/", createEvent);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);

module.exports = router;
