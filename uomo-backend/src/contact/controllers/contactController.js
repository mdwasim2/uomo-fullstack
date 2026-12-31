const asyncHandler = require("express-async-handler");
const { parseListOptions, assertObjectId } = require("../../utils/query");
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
  const params = parseListOptions(req.query, {
    limit: 20,
    maxLimit: 1000,
    sort: "-createdAt",
  });

  const filter = {};
  // The inbox hides archived messages unless they are asked for
  filter.status = req.query.status || { $ne: "archived" };

  const result = await contactService.listContactMessages(filter, params);
  res.json(result);
});

const updateContactMessage = asyncHandler(async (req, res) => {
  res.json(
    await contactService.updateContactMessage(
      assertObjectId(req.params.id),
      req.body.status,
    ),
  );
});

const deleteContactMessage = asyncHandler(async (req, res) => {
  await contactService.deleteContactMessage(assertObjectId(req.params.id));
  res.json({ message: "Message deleted" });
});

module.exports = {
  updateContactMessage,
  deleteContactMessage,
  submitContact,
  getContactMessages,
};
