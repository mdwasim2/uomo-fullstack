const asyncHandler = require("express-async-handler");
const User = require("../models/userModel");
const httpError = require("../utils/httpError");
const { verifyAccessToken } = require("../utils/jwtUtils");
const { hasPermission } = require("../utils/permissions");

/**
 * The Authorization header wins over the cookie. Cookies are shared by every
 * localhost port, so a dashboard sign-in would otherwise change who the
 * storefront's requests run as.
 */
const readToken = (req) => {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);
  return req.cookies?.accessToken || null;
};

const loadUser = async (token) => {
  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (_error) {
    throw httpError(401, "Not authorized, token failed");
  }

  const user = await User.findById(decoded.id)
    .populate("staffRole", "name permissions")
    .lean();
  if (!user || !user.isActive) throw httpError(401, "Not authorized");

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    merchantStatus: user.merchantStatus,
    roleName: user.staffRole?.name,
    permissions: user.staffRole?.permissions || [],
  };
};

const protect = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw httpError(401, "Not authorized, no token");
  req.user = await loadUser(token);
  next();
});

const optionalProtect = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      req.user = await loadUser(token);
    } catch (_error) {
      // An expired token on a public route means "guest"
    }
  }
  next();
});

const guard = (allowed, message) => (req, _res, next) =>
  next(allowed(req.user) ? undefined : httpError(403, message));

const isApprovedMerchant = (user) =>
  user?.role === "merchant" && user.merchantStatus === "approved";

/** Admins only: staff accounts, roles and the activity log. */
const admin = guard(
  (user) => user?.role === "admin",
  "Only an administrator can do this",
);

const merchant = guard(
  isApprovedMerchant,
  "This needs an approved merchant account",
);

/** Admins, and staff whose role includes the permission. */
const can = (permission) =>
  guard(
    (user) => hasPermission(user, permission),
    "Your role does not allow this",
  );

/** As `can`, and also approved merchants working on their own records. */
const canOrMerchant = (permission) =>
  guard(
    (user) => hasPermission(user, permission) || isApprovedMerchant(user),
    "Your role does not allow this",
  );

/** Anyone who may open the dashboard. */
const dashboardUser = guard(
  (user) =>
    user?.role === "admin" ||
    user?.role === "staff" ||
    isApprovedMerchant(user),
  "This account cannot use the dashboard",
);

module.exports = {
  protect,
  optionalProtect,
  admin,
  merchant,
  can,
  canOrMerchant,
  dashboardUser,
  isApprovedMerchant,
};
