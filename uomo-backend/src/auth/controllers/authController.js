const asyncHandler = require("express-async-handler");
const authService = require("../services/authService");
const passwordResetService = require("../services/passwordResetService");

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
  const { accessToken, refreshToken } = authService.generateTokens(user._id);

  // Store refresh token in DB
  await authService.updateUser(user._id, {
    refreshToken,
  });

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

  const user = await authService.authenticateUser(identifier, password);
  const { accessToken, refreshToken } = authService.generateTokens(user._id);

  // Store refresh token in DB
  await authService.updateUser(user._id, {
    refreshToken,
  });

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
  const { refreshToken: token } = req.cookies;

  if (!token) {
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
  const { refreshToken: token } = req.cookies;

  if (token) {
    await authService.clearUserRefreshToken(token);
  }

  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");

  res.json({ message: "Logged out successfully" });
});

const getMerchants = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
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

  res.json({
    id: updated._id,
    name: updated.name,
    email: updated.email,
    phone: updated.phone,
    role: updated.role,
    merchantStatus: updated.merchantStatus,
    businessName: updated.businessName,
    businessDescription: updated.businessDescription,
    businessAddress: updated.businessAddress,
    profileImage: updated.profileImage,
    addressLine1: updated.addressLine1,
    addressLine2: updated.addressLine2,
    city: updated.city,
    state: updated.state,
    postalCode: updated.postalCode,
    country: updated.country,
    billingAddress: updated.billingAddress,
    shippingAddress: updated.shippingAddress,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const allowedFields = [
    "name",
    "email",
    "phone",
    "role",
    "merchantStatus",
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

  res.json({
    id: updated._id,
    name: updated.name,
    email: updated.email,
    phone: updated.phone,
    role: updated.role,
    merchantStatus: updated.merchantStatus,
    businessName: updated.businessName,
    businessDescription: updated.businessDescription,
    businessAddress: updated.businessAddress,
    profileImage: updated.profileImage,
    addressLine1: updated.addressLine1,
    addressLine2: updated.addressLine2,
    city: updated.city,
    state: updated.state,
    postalCode: updated.postalCode,
    country: updated.country,
    billingAddress: updated.billingAddress,
    shippingAddress: updated.shippingAddress,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const removed = await authService.deleteUser(userId);
  if (!removed) {
    res.status(404);
    throw new Error("User not found");
  }
  res.json({ message: "User deleted successfully" });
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
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.merchantStatus = req.query.status;
  if (req.query.merchantStatus) {
    filter.merchantStatus = req.query.merchantStatus;
  }
  if (typeof req.query.isActive !== "undefined") {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await authService.getAllUsers(filter, params);
  res.json(result);
});

const getMe = asyncHandler(async (req, res) => {
  console.log("Authenticated User ID:", req.user.id); // Debugging log
  const user = await authService.getUserById(req.user.id);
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
});

const toggleUserActive = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    res.status(400);
    throw new Error("isActive must be a boolean value");
  }

  const user = await authService.updateUser(userId, { isActive });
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
  updateUser,
  deleteUser,
  toggleUserActive,
  getUserStatus,
};
