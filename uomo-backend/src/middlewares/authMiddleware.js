const asyncHandler = require("express-async-handler");
const authService = require("../auth/services/authService");
const { verifyAccessToken } = require("../utils/jwtUtils");

const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in cookies first, then headers
  if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  } else if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token");
  }

  try {
    const decoded = verifyAccessToken(token);
    const user = await authService.findUserById(decoded.id);
    if (!user) {
      res.status(401);
      throw new Error("Not authorized");
    }

    // Check if user is active
    if (!user.isActive) {
      res.status(403);
      throw new Error("User account is inactive");
    }

    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    next();
  } catch (error) {
    res.status(401);
    throw new Error("Not authorized, token failed");
  }
});

const admin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized as admin");
  }
  next();
};

const merchant = asyncHandler(async (req, res, next) => {
  if (req.user?.role !== "merchant") {
    res.status(403);
    throw new Error("Not authorized as merchant");
  }

  // Check if merchant is approved
  const user = await authService.findUserById(req.user.id);
  if (user.merchantStatus !== "approved") {
    res.status(403);
    throw new Error("Merchant account not approved yet");
  }

  next();
});

const merchantOrAdmin = asyncHandler(async (req, res, next) => {
  if (req.user?.role === "admin") {
    return next();
  }

  if (req.user?.role !== "merchant") {
    res.status(403);
    throw new Error("Not authorized");
  }

  const user = await authService.findUserById(req.user.id);
  if (user.merchantStatus !== "approved") {
    res.status(403);
    throw new Error("Merchant account not approved yet");
  }

  next();
});

const optionalProtect = asyncHandler(async (req, _res, next) => {
  let token;

  if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  } else if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next();
  }

  try {
    const decoded = verifyAccessToken(token);
    const user = await authService.findUserById(decoded.id);

    if (user && user.isActive) {
      req.user = {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      };
    }
  } catch (_error) {
    // Ignore invalid token in optional auth mode
  }

  next();
});

module.exports = { protect, admin, merchant, merchantOrAdmin, optionalProtect };
