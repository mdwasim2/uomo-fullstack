const asyncHandler = require("express-async-handler");
const contactService = require("../services/contactService");

const submitContact = asyncHandler(async (req, res) => {
  const { name, email, message, source } = req.body;

  const saved = await contactService.submitContactMessage({
    name,
    email,
    message,
    source,
  });

  res.status(201).json({
    message: "Your message has been sent successfully",
    item: saved,
  });
});

const getContactMessages = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };

  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const result = await contactService.listContactMessages(filter, params);
  res.json(result);
});

module.exports = {
  submitContact,
  getContactMessages,
};
