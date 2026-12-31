const crypto = require("crypto");

const isProduction = () => process.env.NODE_ENV === "production";

const PLACEHOLDERS = [/^replace_with/i, /^changeme$/i, /^your_/i, /^secret$/i];
const isUsable = (value) =>
  Boolean(value) && !PLACEHOLDERS.some((pattern) => pattern.test(value));

const generated = {};

/**
 * Secrets come from JWT_ACCESS_SECRET / JWT_REFRESH_SECRET, or are derived
 * from a single JWT_SECRET. There is deliberately no built-in fallback: a
 * known default would let anyone sign an admin token.
 */
const getJwtSecret = (kind) => {
  const own = process.env[`JWT_${kind.toUpperCase()}_SECRET`];
  if (isUsable(own)) return own;

  if (isUsable(process.env.JWT_SECRET)) {
    return crypto
      .createHmac("sha256", process.env.JWT_SECRET)
      .update(`uomo:${kind}`)
      .digest("hex");
  }

  if (isProduction()) {
    throw new Error(
      `JWT_${kind.toUpperCase()}_SECRET (or JWT_SECRET) must be set to a real value in production`,
    );
  }

  if (!generated[kind]) {
    generated[kind] = crypto.randomBytes(48).toString("hex");
    console.warn(
      `[dev] No usable JWT ${kind} secret set. Using a random one, so sign-ins end when the server restarts.`,
    );
  }
  return generated[kind];
};

/** Fail at startup instead of on the first login. */
const assertEnvironment = () => {
  getJwtSecret("access");
  getJwtSecret("refresh");
};

module.exports = { isProduction, getJwtSecret, assertEnvironment };
