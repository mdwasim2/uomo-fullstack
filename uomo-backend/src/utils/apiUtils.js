const buildApiResponse = (data, message = "Success", meta = {}) => ({
  success: true,
  message,
  data,
  meta,
});

const buildErrorResponse = (error, code = 500) => ({
  success: false,
  message: error.message || "Internal Server Error",
  code,
});

module.exports = { buildApiResponse, buildErrorResponse };
