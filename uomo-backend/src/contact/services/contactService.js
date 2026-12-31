const { notify } = require("../../notifications/services/notificationService");
const httpError = require("../../utils/httpError");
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

  const saved = await ContactMessage.create({
    name: normalizedName.slice(0, 120),
    email: normalizedEmail,
    message: normalizedMessage.slice(0, 5000),
    source: String(source || "contact-page")
      .trim()
      .slice(0, 60),
  });
  await notify({
    type: "message",
    title: `Message from ${saved.name}`,
    body: saved.message.slice(0, 120),
    link: `/messages?open=${saved._id}`,
    permission: "messages.manage",
  });
  return saved;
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

const updateContactMessage = async (id, status) => {
  const message = await ContactMessage.findByIdAndUpdate(
    id,
    { status },
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!message) throw httpError(404, "Message not found");
  return message;
};

const deleteContactMessage = async (id) => {
  if (!(await ContactMessage.findByIdAndDelete(id))) {
    throw httpError(404, "Message not found");
  }
};

module.exports = {
  updateContactMessage,
  deleteContactMessage,
  submitContactMessage,
  listContactMessages,
};
