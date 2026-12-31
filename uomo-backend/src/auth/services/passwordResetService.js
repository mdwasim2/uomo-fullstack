const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../../models/userModel");
const httpError = require("../../utils/httpError");
const { isMailConfigured, sendMail } = require("../../utils/mailer");

const TOKEN_TTL_MS = 60 * 60 * 1000;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const assertCanSend = () => {
  if (!isMailConfigured() && process.env.NODE_ENV !== "development") {
    throw httpError(503, "Password reset email is not available right now");
  }
};

/** Email a one-hour link. In development without SMTP it is logged instead. */
const sendResetLink = async (user) => {
  assertCanSend();
  const token = crypto.randomBytes(32).toString("hex");
  await User.updateOne(
    { _id: user._id },
    {
      passwordResetToken: hashToken(token),
      passwordResetExpires: new Date(Date.now() + TOKEN_TTL_MS),
    },
  );

  const storefront = (
    process.env.STOREFRONT_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const link = `${storefront}/reset-password/${token}`;

  if (!isMailConfigured()) {
    console.log(`[dev] SMTP is not configured. Password reset link: ${link}`);
    return;
  }

  await sendMail({
    to: user.email,
    subject: "Reset your Uomo password",
    text: `Use this link to choose a new password. It expires in 1 hour.\n\n${link}\n\nIf you did not ask for this, you can ignore this email.`,
    html: `<p>Use this link to choose a new password. It expires in 1 hour.</p><p><a href="${link}">Reset password</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
  });
};

const requestPasswordReset = async (email) => {
  if (typeof email !== "string" || !email.trim()) {
    throw httpError(400, "Email is required");
  }
  assertCanSend();

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  // The caller always sends the same reply, so accounts cannot be discovered
  if (!user || !user.isActive) return;

  // Not awaited: response time must not reveal whether the account exists
  sendResetLink(user).catch((error) =>
    console.error("Password reset email failed:", error.message),
  );
};

const resetPassword = async (token, password) => {
  if (typeof password !== "string" || password.length < 8) {
    throw httpError(400, "Password must be at least 8 characters");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  // Clearing sessions signs the account out of other sessions
  const user = await User.findOneAndUpdate(
    {
      passwordResetToken: hashToken(String(token || "")),
      passwordResetExpires: { $gt: new Date() },
    },
    {
      $set: { password: hashedPassword, sessions: [] },
      $unset: {
        refreshToken: 1,
        passwordResetToken: 1,
        passwordResetExpires: 1,
      },
    },
  );

  if (!user) throw httpError(400, "This reset link is invalid or has expired");
};

module.exports = { requestPasswordReset, sendResetLink, resetPassword };
