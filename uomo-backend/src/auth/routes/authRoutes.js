const express = require("express");
const multer = require("multer");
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
  toggleUserActive,
  getUserStatus,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");
const { protect, admin } = require("../../middlewares/authMiddleware");

const router = express.Router();
const uploadMiddleware = multer({ storage: multer.memoryStorage() });

router.post("/register", register);
router.post("/register-merchant", registerMerchant);
router.post("/login", login);
router.post("/refresh", refreshToken);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

router.get("/allusers", protect, admin, allUsers);
router.get("/me", protect, getMe);
router.put("/me", protect, uploadMiddleware.single("profileImage"), updateMe);

// Admin-only merchant management routes
router.get("/merchants", protect, admin, getMerchants);
router.put("/merchants/:id/approve", protect, admin, approveMerchant);
router.put("/merchants/:id/reject", protect, admin, rejectMerchant);

// Admin-only user active/inactive management routes
router.put("/users/:id/toggle-active", protect, admin, toggleUserActive);
router.get("/users/:id/status", protect, admin, getUserStatus);

module.exports = router;
