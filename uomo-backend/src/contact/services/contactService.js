const ContactMessage = require("../../models/contactMessageModel");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const submitContactMessage = async ({ name, email, message, source }) => {
  const normalizedName = String(name || "").trim();
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const normalizedMessage = String(message || "").trim();

  if (!normalizedName) {
    const error = new Error("Name is required");
    error.statusCode = 400;
    throw error;
  }

  if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
    const error = new Error("A valid email is required");
    error.statusCode = 400;
    throw error;
  }

  if (!normalizedMessage || normalizedMessage.length < 10) {
    const error = new Error("Message must be at least 10 characters");
    error.statusCode = 400;
    throw error;
  }

  return ContactMessage.create({
    name: normalizedName,
    email: normalizedEmail,
    message: normalizedMessage,
    source: String(source || "contact-page").trim(),
  });
};

const listContactMessages = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    ContactMessage.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    ContactMessage.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

module.exports = {
  submitContactMessage,
  listContactMessages,
};
