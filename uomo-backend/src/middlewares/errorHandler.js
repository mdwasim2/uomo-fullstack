const { MulterError } = require("multer");

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/** Map library errors to a status and a message a person can act on. */
const describe = (err, res) => {
  if (err.statusCode) return { status: err.statusCode, message: err.message };

  if (err.name === "ZodError") {
    return { status: 400, message: err.issues[0]?.message || "Invalid data" };
  }
  if (err.name === "ValidationError" && err.errors) {
    const first = Object.values(err.errors)[0];
    return { status: 400, message: first?.message || "Invalid data" };
  }
  if (err.name === "CastError") {
    return { status: 400, message: `Invalid ${err.path}` };
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return { status: 409, message: `That ${field} is already in use` };
  }
  if (err instanceof MulterError) {
    return {
      status: 400,
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "Each file must be smaller than 8 MB"
          : err.message,
    };
  }
  if (err.type === "entity.too.large") {
    return { status: 413, message: "That request is too large" };
  }
  if (err.type === "entity.parse.failed") {
    return { status: 400, message: "Invalid JSON" };
  }

  const status =
    res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  return { status, message: err.message };
};

const errorHandler = (err, req, res, _next) => {
  const { status, message } = describe(err, res);
  const isProduction = process.env.NODE_ENV === "production";

  if (status >= 500) console.error(`${req.method} ${req.originalUrl}`, err);

  res.status(status).json({
    // Internal details stay in the log
    message: status >= 500 && isProduction ? "Something went wrong" : message,
    errors: err.statusCode ? err.errors : undefined,
    stack: isProduction || status < 500 ? undefined : err.stack,
  });
};

module.exports = { notFound, errorHandler };
