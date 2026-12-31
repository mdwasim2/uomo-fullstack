const { rateLimit } = require("express-rate-limit");

/** Remove MongoDB operators ({"$gt": ""}) and dotted keys from user input. */
const strip = (value, depth = 0) => {
  if (!value || typeof value !== "object" || Buffer.isBuffer(value)) return;
  if (depth > 12) return;
  Object.keys(value).forEach((key) => {
    if (key.startsWith("$") || key === "__proto__") {
      delete value[key];
    } else {
      strip(value[key], depth + 1);
    }
  });
};

const sanitizeInput = (req, _res, next) => {
  strip(req.body);
  strip(req.query);
  // Filters expect scalars: ?status[ne]=x and ?status=a&status=b are not used
  Object.keys(req.query).forEach((key) => {
    if (typeof req.query[key] === "object") delete req.query[key];
  });
  next();
};

const limiter = (windowMinutes, max, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.RATE_LIMIT_DISABLED === "true",
    handler: (_req, res) => res.status(429).json({ message }),
  });

const slowDown = "Too many requests. Please wait a few minutes and try again.";

module.exports = {
  sanitizeInput,
  apiLimiter: limiter(5, 1500, slowDown),
  // Failed sign-ins only: a whole office can share one address
  loginLimiter: rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.RATE_LIMIT_DISABLED === "true",
    handler: (_req, res) =>
      res.status(429).json({
        message: "Too many failed sign-in attempts. Try again in 15 minutes.",
      }),
  }),
  formLimiter: limiter(15, 30, slowDown),
  vitalsLimiter: limiter(15, 200, slowDown),
  orderLimiter: limiter(15, 40, slowDown),
};
