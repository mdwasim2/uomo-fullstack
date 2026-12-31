const express = require("express");
const {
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
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");
const { protect, can } = require("../../middlewares/authMiddleware");
const { loginLimiter, formLimiter } = require("../../middlewares/security");
const { imageUpload } = require("../../middlewares/upload");

const router = express.Router();

router.post("/register", formLimiter, register);
router.post("/register-merchant", formLimiter, registerMerchant);
router.post("/login", loginLimiter, login);
router.post("/refresh", refreshToken);
router.post("/logout", logout);
router.post("/forgot-password", formLimiter, forgotPassword);
router.post("/reset-password/:token", formLimiter, resetPassword);

router.get("/allusers", protect, can("customers.view"), allUsers);
router.get("/me", protect, getMe);
router.put("/me", protect, imageUpload.single("profileImage"), updateMe);

router.put("/me/password", protect, formLimiter, changePassword);

// Staff merchant management routes
router.get("/merchants", protect, can("customers.view"), getMerchants);
router.put(
  "/merchants/:id/approve",
  protect,
  can("customers.manage"),
  approveMerchant,
);
router.put(
  "/merchants/:id/reject",
  protect,
  can("customers.manage"),
  rejectMerchant,
);

// Staff user active/inactive management routes
router.put(
  "/users/:id/toggle-active",
  protect,
  can("customers.manage"),
  toggleUserActive,
);
router.get("/users/:id/status", protect, can("customers.view"), getUserStatus);

module.exports = router;
