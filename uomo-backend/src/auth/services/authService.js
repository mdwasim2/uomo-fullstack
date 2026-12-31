const bcrypt = require("bcryptjs");
const User = require("../../models/userModel");
const httpError = require("../../utils/httpError");
const {
  REFRESH_TTL_MS,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require("../../utils/jwtUtils");

const MAX_SESSIONS = 10;
// Two tabs can refresh at once; the replaced token stays valid this long
const ROTATION_GRACE_MS = 60 * 1000;

const normalizeEmail = (email) =>
  String(email || "")
    .trim()
    .toLowerCase() || undefined;
const normalizePhone = (phone) => String(phone || "").trim() || undefined;

/** An index violation during a race still reads as "already registered". */
const EXISTS_MESSAGE = "An account already uses this email or phone";

const assertPassword = (password) => {
  if (typeof password !== "string" || password.length < 8) {
    throw httpError(400, "Password must be at least 8 characters");
  }
  if (password.length > 200) throw httpError(400, "Password is too long");
};

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 12);
};

const comparePassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

// User-related functions
const findUserByEmail = async (email) => User.findOne({ email });

const findUserByPhone = async (phone) => User.findOne({ phone });

const findUserByEmailOrPhone = async (identifier) => {
  const value = String(identifier || "").trim();
  return User.findOne({
    $or: [{ email: value.toLowerCase() }, { phone: value }],
  }).select("+password");
};

const findUserByEmailOrPhoneForRegistration = async (email, phone) => {
  const query = { $or: [] };
  if (email) query.$or.push({ email });
  if (phone) query.$or.push({ phone });
  return User.findOne(query);
};

const findUserById = async (id) => User.findById(id).lean();

const createUser = async (payload) => User.create(payload);

const updateUser = async (id, payload) => {
  const changes = { ...payload };
  if ("email" in changes) changes.email = normalizeEmail(changes.email);
  if ("phone" in changes) changes.phone = normalizePhone(changes.phone);

  // Both are unique, so an empty one has to be removed: a stored "" would
  // clash with the next account that has none
  const emptied = ["email", "phone"].filter(
    (key) => key in changes && !changes[key],
  );
  if (emptied.length) {
    const user = await User.findById(id).select("email phone").lean();
    const left = { ...user, ...changes };
    if (!left.email && !left.phone) {
      throw httpError(400, "Keep an email or a phone number on the account");
    }
    emptied.forEach((key) => delete changes[key]);
  }

  return User.findByIdAndUpdate(
    id,
    {
      $set: changes,
      ...(emptied.length && {
        $unset: Object.fromEntries(emptied.map((key) => [key, 1])),
      }),
    },
    { returnDocument: "after", runValidators: true },
  ).lean();
};

const registerUser = async (userData) => {
  const { name, password } = userData;
  const email = normalizeEmail(userData.email);
  const phone = normalizePhone(userData.phone);
  assertPassword(password);

  // Check for existing user
  const existingUser = await findUserByEmailOrPhoneForRegistration(
    email,
    phone,
  );

  if (existingUser) {
    throw httpError(409, EXISTS_MESSAGE);
  }

  // Hash password and create user
  const hashedPassword = await hashPassword(password);
  const user = await createUser({
    name,
    email,
    phone,
    password: hashedPassword,
  });

  return user;
};

const registerMerchant = async (merchantData) => {
  const { name, password, businessName, businessDescription, businessAddress } =
    merchantData;
  const email = normalizeEmail(merchantData.email);
  const phone = normalizePhone(merchantData.phone);
  assertPassword(password);

  // Check for existing user
  const existingUser = await findUserByEmailOrPhoneForRegistration(
    email,
    phone,
  );

  if (existingUser) {
    throw httpError(409, EXISTS_MESSAGE);
  }

  // Hash password and create merchant
  const hashedPassword = await hashPassword(password);
  const merchant = await createUser({
    name,
    email,
    phone,
    password: hashedPassword,
    role: "merchant",
    merchantStatus: "pending",
    businessName,
    businessDescription,
    businessAddress,
  });

  return merchant;
};

const authenticateUser = async (identifier, password) => {
  const user = await findUserByEmailOrPhone(identifier);

  if (!user) {
    throw httpError(401, "Incorrect email, phone or password");
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw httpError(401, "Incorrect email, phone or password");
  }

  // Check if user is active
  if (!user.isActive) {
    throw httpError(403, "This account has been deactivated");
  }

  if (user.role === "merchant") {
    if (user.merchantStatus === "pending") {
      throw httpError(403, "Your merchant account is waiting for approval");
    }
    if (user.merchantStatus === "rejected") {
      throw httpError(403, "Your merchant application was not approved");
    }
  }

  return user;
};

/** Issue tokens and record the device's session. */
const startSession = async (userId) => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);
  const session = {
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  };

  await User.updateOne(
    { _id: userId },
    { $pull: { sessions: { expiresAt: { $lt: new Date() } } } },
  );
  await User.updateOne(
    { _id: userId },
    {
      $push: { sessions: { $each: [session], $slice: -MAX_SESSIONS } },
      $set: { lastLoginAt: new Date() },
    },
  );
  return { accessToken, refreshToken };
};

const verifyAndRefreshTokens = async (refreshToken) => {
  const invalid = httpError(401, "Your session has ended. Sign in again.");
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (_error) {
    throw invalid;
  }

  const user = await User.findById(decoded.id).select(
    "+sessions +refreshToken",
  );
  if (!user?.isActive) throw invalid;

  const tokenHash = hashToken(refreshToken);
  const session = user.sessions.find(
    (item) => item.tokenHash === tokenHash && item.expiresAt > new Date(),
  );
  if (!session && user.refreshToken !== refreshToken) throw invalid;

  if (session) {
    const graceEnd = new Date(Date.now() + ROTATION_GRACE_MS);
    if (session.expiresAt > graceEnd) {
      await User.updateOne(
        { _id: user._id, "sessions.tokenHash": tokenHash },
        { $set: { "sessions.$.expiresAt": graceEnd } },
      );
    }
  } else {
    await User.updateOne({ _id: user._id }, { $unset: { refreshToken: 1 } });
  }

  return startSession(user._id);
};

const endSession = async (refreshToken) => {
  try {
    const decoded = verifyRefreshToken(refreshToken);
    await User.updateOne(
      { _id: decoded.id },
      {
        $pull: { sessions: { tokenHash: hashToken(refreshToken) } },
        $unset: { refreshToken: 1 },
      },
    );
  } catch (_error) {
    // Signing out with an expired token is fine
  }
};

const endAllSessions = async (userId) =>
  User.updateOne(
    { _id: userId },
    { $set: { sessions: [] }, $unset: { refreshToken: 1 } },
  );

const changePassword = async (userId, currentPassword, newPassword) => {
  assertPassword(newPassword);
  const user = await User.findById(userId).select("+password");
  if (
    !user ||
    !(await comparePassword(String(currentPassword || ""), user.password))
  ) {
    throw httpError(400, "Your current password is incorrect");
  }
  await User.updateOne(
    { _id: userId },
    { password: await hashPassword(newPassword) },
  );
  await endAllSessions(userId);
  return startSession(userId);
};

const getMerchants = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const query = { role: "merchant", ...filter };

  const [items, total] = await Promise.all([
    User.find(query).sort(sort).skip(skip).limit(limit).lean(),
    User.countDocuments(query),
  ]);

  return { items, total, page, limit };
};

const updateMerchantStatus = async (merchantId, merchantStatus) => {
  const merchant = await User.findOneAndUpdate(
    { _id: merchantId, role: "merchant" },
    { merchantStatus },
    {
      returnDocument: "after",
      runValidators: true,
    },
  ).lean();

  if (!merchant) {
    throw httpError(404, "Merchant not found");
  }

  return merchant;
};

const approveMerchant = async (merchantId) => {
  return updateMerchantStatus(merchantId, "approved");
};

const rejectMerchant = async (merchantId) => {
  return updateMerchantStatus(merchantId, "rejected");
};

const getAllUsers = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getUserById = async (id) => User.findById(id).lean();

module.exports = {
  // User management functions
  findUserByEmail,
  findUserByPhone,
  findUserByEmailOrPhone,
  findUserByEmailOrPhoneForRegistration,
  findUserById,
  createUser,
  updateUser,
  getAllUsers,
  // Authentication functions
  registerUser,
  registerMerchant,
  authenticateUser,
  verifyAndRefreshTokens,
  startSession,
  endSession,
  endAllSessions,
  changePassword,
  hashPassword,
  assertPassword,
  normalizeEmail,
  normalizePhone,
  // Merchant management functions
  getMerchants,
  approveMerchant,
  rejectMerchant,
  getUserById,
};
