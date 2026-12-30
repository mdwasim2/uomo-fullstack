const bcrypt = require("bcryptjs");
const User = require("../../models/userModel");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../../utils/jwtUtils");

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 12);
};

const comparePassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

// User-related functions
const findUserByEmail = async (email) => User.findOne({ email });

const findUserByPhone = async (phone) => User.findOne({ phone });

const findUserByEmailOrPhone = async (identifier) =>
  User.findOne({ $or: [{ email: identifier }, { phone: identifier }] });

const findUserByEmailOrPhoneForRegistration = async (email, phone) => {
  const query = { $or: [] };
  if (email) query.$or.push({ email });
  if (phone) query.$or.push({ phone });
  return User.findOne(query);
};

const findUserById = async (id) => User.findById(id).lean();

const createUser = async (payload) => User.create(payload);

const updateUser = async (id, payload) =>
  User.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();

const registerUser = async (userData) => {
  const { name, email, phone, password } = userData;

  // Check for existing user
  const existingUser = await findUserByEmailOrPhoneForRegistration(
    email,
    phone,
  );

  if (existingUser) {
    throw new Error("User already exists with this email or phone");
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
  const {
    name,
    email,
    phone,
    password,
    businessName,
    businessDescription,
    businessAddress,
  } = merchantData;

  // Check for existing user
  const existingUser = await findUserByEmailOrPhoneForRegistration(
    email,
    phone,
  );

  if (existingUser) {
    throw new Error("User already exists with this email or phone");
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
    throw new Error("Invalid credentials");
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid credentials");
  }

  // Check if user is active
  if (!user.isActive) {
    throw new Error("User account is inactive. Please contact administrator.");
  }

  if (user.role === "merchant") {
    if (user.merchantStatus === "pending") {
      throw new Error("Merchant account is pending approval");
    }
    if (user.merchantStatus === "rejected") {
      throw new Error("Merchant account has been rejected");
    }
  }

  return user;
};

const generateTokens = (userId) => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);
  return { accessToken, refreshToken };
};

const verifyAndRefreshTokens = async (refreshToken) => {
  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await findUserById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      throw new Error("Invalid refresh token");
    }

    const tokens = generateTokens(user._id);

    // Update refresh token in DB
    await updateUser(user._id, {
      refreshToken: tokens.refreshToken,
    });

    return tokens;
  } catch (error) {
    throw new Error("Invalid refresh token");
  }
};

const clearUserRefreshToken = async (refreshToken) => {
  try {
    const decoded = verifyRefreshToken(refreshToken);
    await updateUser(decoded.id, { refreshToken: null });
  } catch (error) {
    // Ignore errors during logout
  }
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
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!merchant) {
    throw new Error("Merchant not found");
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

const deleteUser = async (id) => User.findByIdAndDelete(id).lean();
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
  deleteUser,
  getAllUsers,
  // Authentication functions
  registerUser,
  registerMerchant,
  authenticateUser,
  generateTokens,
  verifyAndRefreshTokens,
  clearUserRefreshToken,
  // Merchant management functions
  getMerchants,
  approveMerchant,
  rejectMerchant,
  getUserById,
};
