const asyncHandler = require("express-async-handler");
const newsletterService = require("../services/newsletterService");

const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email, source } = req.body;
  const result = await newsletterService.subscribe({ email, source });

  if (result.alreadySubscribed) {
    return res.status(200).json({
      message: "This email is already subscribed",
      alreadySubscribed: true,
      subscriber: result.subscriber,
    });
  }

  return res.status(201).json({
    message: "Newsletter subscription successful",
    alreadySubscribed: false,
    subscriber: result.subscriber,
  });
});

module.exports = {
  subscribeNewsletter,
};
