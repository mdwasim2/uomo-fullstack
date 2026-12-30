const httpError = require("../utils/httpError");

/**
 * Validate req.body with a zod schema and replace it with the parsed result,
 * so unknown keys never reach a service.
 */
const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (result.success) {
    req.body = result.data;
    return next();
  }

  const errors = result.error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
  const first = errors[0];
  const error = httpError(
    400,
    first.field ? `${first.field}: ${first.message}` : first.message,
  );
  error.errors = errors;
  return next(error);
};

module.exports = validate;
