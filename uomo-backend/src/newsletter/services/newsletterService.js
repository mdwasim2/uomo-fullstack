const httpError = require("../../utils/httpError");
const { contains } = require("../../utils/query");
const NewsletterSubscriber = require("../../models/newsletterSubscriberModel");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeEmail = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const subscribe = async ({ email, source }) => {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
    const error = new Error("Please provide a valid email address");
    error.statusCode = 400;
    throw error;
  }

  const normalizedSource = ["popup", "footer"].includes(source)
    ? source
    : "unknown";

  const existingSubscriber = await NewsletterSubscriber.findOne({
    email: normalizedEmail,
  }).lean();

  if (existingSubscriber) {
    return {
      alreadySubscribed: true,
      subscriber: existingSubscriber,
    };
  }

  const subscriber = await NewsletterSubscriber.create({
    email: normalizedEmail,
    source: normalizedSource,
  });

  return {
    alreadySubscribed: false,
    subscriber,
  };
};

const listSubscribers = async ({ search }, { page, limit, skip, sort }) => {
  const filter = search ? { email: contains(search) } : {};
  const [items, total] = await Promise.all([
    NewsletterSubscriber.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    NewsletterSubscriber.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

const setSubscriberActive = async (id, isActive) => {
  const item = await NewsletterSubscriber.findByIdAndUpdate(
    id,
    { isActive },
    { returnDocument: "after" },
  ).lean();
  if (!item) throw httpError(404, "Subscriber not found");
  return item;
};

const deleteSubscriber = async (id) => {
  if (!(await NewsletterSubscriber.findByIdAndDelete(id))) {
    throw httpError(404, "Subscriber not found");
  }
};

module.exports = {
  listSubscribers,
  setSubscriberActive,
  deleteSubscriber,
  subscribe,
};
