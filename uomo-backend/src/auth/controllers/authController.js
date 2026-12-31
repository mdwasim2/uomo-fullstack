const asyncHandler = require("express-async-handler");
const authService = require("../services/authService");
const { parseListOptions, contains } = require("../../utils/query");
const { notify } = require("../../notifications/services/notificationService");
const { recordSignIn } = require("../../middlewares/activityLogger");
const passwordResetService = require("../services/passwordResetService");

/** The account as its owner sees it. */
const toProfile = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isActive: user.isActive,
  merchantStatus: user.merchantStatus,
  businessName: user.businessName,
  businessDescription: user.businessDescription,
  businessAddress: user.businessAddress,
  profileImage: user.profileImage,
  addressLine1: user.addressLine1,
  addressLine2: user.addressLine2,
  city: user.city,
  state: user.state,
  postalCode: user.postalCode,
  country: user.country,
  billingAddress: user.billingAddress,
  shippingAddress: user.shippingAddress,
});

const setTokenCookies = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !password || (!email && !phone)) {
    res.status(400);
    throw new Error("Name, password, and either email or phone are required");
  }

  const user = await authService.registerUser({ name, email, phone, password });
  const { accessToken, refreshToken } = await authService.startSession(
    user._id,
  );

  setTokenCookies(res, accessToken, refreshToken);

  res.status(201).json({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    accessToken,
    refreshToken,
    expiresIn: "15m",
  });
});

const registerMerchant = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    businessName,
    businessDescription,
    businessAddress,
  } = req.body;

  if (!name || !password || (!email && !phone) || !businessName) {
    res.status(400);
    throw new Error(
      "Name, password, business name, and either email or phone are required",
    );
  }

  const merchant = await authService.registerMerchant({
    name,
    email,
    phone,
    password,
    businessName,
    businessDescription,
    businessAddress,
  });
  await notify({
    type: "merchant",
    title: `${merchant.businessName} asked to sell on the store`,
    link: "/merchants",
    permission: "customers.manage",
  });

  res.status(201).json({
    id: merchant._id,
    name: merchant.name,
    email: merchant.email,
    phone: merchant.phone,
    role: merchant.role,
    merchantStatus: merchant.merchantStatus,
    businessName: merchant.businessName,
    message: "Merchant account created successfully. Awaiting admin approval.",
  });
});

const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    res.status(400);
    throw new Error("Identifier (email/phone) and password are required");
  }

  let user;
  try {
    user = await authService.authenticateUser(identifier, password);
  } catch (error) {
    // Not awaited: response time must not reveal whose account it is
    authService
      .findUserByEmailOrPhone(identifier)
      .then((account) => recordSignIn(account, req, false))
      .catch(() => undefined);
    throw error;
  }
  const { accessToken, refreshToken } = await authService.startSession(
    user._id,
  );
  recordSignIn(user, req, true);

  setTokenCookies(res, accessToken, refreshToken);

  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    merchantStatus: user.merchantStatus,
    businessName: user.businessName,
    accessToken,
    refreshToken,
    expiresIn: "15m",
  });
});

const refreshToken = asyncHandler(async (req, res) => {
  // The body comes first: cookies are not sent when the site and the API are on
  // different domains, and on localhost they are shared between both frontends
  const token = req.body?.refreshToken || req.cookies?.refreshToken;

  if (typeof token !== "string" || !token) {
    res.status(401);
    throw new Error("No refresh token provided");
  }

  const { accessToken, refreshToken } =
    await authService.verifyAndRefreshTokens(token);

  setTokenCookies(res, accessToken, refreshToken);

  res.json({
    message: "Tokens refreshed",
    accessToken,
    refreshToken,
    expiresIn: "15m",
  });
});

const logout = asyncHandler(async (req, res) => {
  const token = req.body?.refreshToken || req.cookies?.refreshToken;

  if (typeof token === "string" && token) {
    await authService.endSession(token);
  }

  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");

  res.json({ message: "Logged out successfully" });
});

const getMerchants = asyncHandler(async (req, res) => {
  const params = parseListOptions(req.query);
  const filter = {};

  if (req.query.status) filter.merchantStatus = req.query.status;

  const result = await authService.getMerchants(filter, params);
  res.json(result);
});

const { uploadImage } = require("../../utils/cloudinary");

const updateMe = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const allowedFields = [
    "name",
    "email",
    "phone",
    "businessName",
    "businessDescription",
    "businessAddress",
    "addressLine1",
    "addressLine2",
    "city",
    "state",
    "postalCode",
    "country",
    "billingAddress",
    "shippingAddress",
  ];
  const updateData = {};

  if (req.file) {
    const imageUrl = await uploadImage(req.file.buffer, "profile_images");
    updateData.profileImage = imageUrl;
  }

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  const updated = await authService.updateUser(userId, updateData);
  if (!updated) {
    res.status(404);
    throw new Error("User not found");
  }

  res.json(toProfile(updated));
});

const approveMerchant = asyncHandler(async (req, res) => {
  const merchant = await authService.approveMerchant(req.params.id);
  res.json({
    message: "Merchant approved successfully",
    merchant: {
      id: merchant._id,
      name: merchant.name,
      email: merchant.email,
      phone: merchant.phone,
      merchantStatus: merchant.merchantStatus,
      businessName: merchant.businessName,
    },
  });
});

const rejectMerchant = asyncHandler(async (req, res) => {
  const merchant = await authService.rejectMerchant(req.params.id);
  res.json({
    message: "Merchant rejected",
    merchant: {
      id: merchant._id,
      name: merchant.name,
      email: merchant.email,
      phone: merchant.phone,
      merchantStatus: merchant.merchantStatus,
      businessName: merchant.businessName,
    },
  });
});

const allUsers = asyncHandler(async (req, res) => {
  const params = parseListOptions(req.query);
  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.merchantStatus = req.query.status;
  if (req.query.merchantStatus) {
    filter.merchantStatus = req.query.merchantStatus;
  }
  if (typeof req.query.isActive !== "undefined") {
    filter.isActive = req.query.isActive === "true";
  }

  if (req.query.search) {
    filter.$or = ["name", "email", "phone", "businessName"].map((field) => ({
      [field]: contains(req.query.search),
    }));
  }

  const result = await authService.getAllUsers(filter, params);
  res.json(result);
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getUserById(req.user.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  res.json({
    ...toProfile(user),
    roleName: req.user.roleName,
    permissions: req.user.permissions,
  });
});

const toggleUserActive = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    res.status(400);
    throw new Error("isActive must be a boolean value");
  }

  const target = await authService.getUserById(userId);
  if (String(userId) === String(req.user.id)) {
    res.status(400);
    throw new Error("You cannot deactivate your own account");
  }
  if (["admin", "staff"].includes(target?.role) && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Only an administrator can change a staff account");
  }

  const user = await authService.updateUser(userId, { isActive });
  if (user && !isActive) await authService.endAllSessions(userId);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.json({
    message: `User ${isActive ? "activated" : "deactivated"} successfully`,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
    },
  });
});

const getUserStatus = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const user = await authService.getUserById(userId);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { accessToken, refreshToken } = await authService.changePassword(
    req.user.id,
    req.body.currentPassword,
    req.body.newPassword,
  );
  setTokenCookies(res, accessToken, refreshToken);
  res.json({ message: "Password changed", accessToken, refreshToken });
});

const forgotPassword = asyncHandler(async (req, res) => {
  await passwordResetService.requestPasswordReset(req.body.email);
  res.json({
    message: "If an account uses that email, a reset link is on its way.",
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  await passwordResetService.resetPassword(req.params.token, req.body.password);
  res.json({ message: "Password updated. You can now log in." });
});

module.exports = {
  forgotPassword,
  resetPassword,
  register,
  registerMerchant,
  login,
  refreshToken,
  logout,
  getMerchants,
  approveMerchant,
  rejectMerchant,
  allUsers,
  getMe,
  updateMe,
  changePassword,
  toggleUserActive,
  getUserStatus,
};
