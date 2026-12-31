const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("./env");

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const generateAccessToken = (userId) =>
  jwt.sign({ id: userId }, getJwtSecret("access"), { expiresIn: "15m" });

// jti keeps two tokens issued in the same second distinct
const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId, jti: crypto.randomUUID() }, getJwtSecret("refresh"), {
    expiresIn: "7d",
  });

const verifyAccessToken = (token) =>
  jwt.verify(token, getJwtSecret("access"), { algorithms: ["HS256"] });

const verifyRefreshToken = (token) =>
  jwt.verify(token, getJwtSecret("refresh"), { algorithms: ["HS256"] });

const hashToken = (token) =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

module.exports = {
  REFRESH_TTL_MS,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
};
