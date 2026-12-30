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

module.exports = {
  subscribe,
};
