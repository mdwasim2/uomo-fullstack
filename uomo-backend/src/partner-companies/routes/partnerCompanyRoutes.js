const express = require("express");
const multer = require("multer");
const {
  getPartnerCompanies,
  getAdminPartnerCompanies,
  createPartnerCompany,
  deletePartnerCompany,
} = require("../controllers/partnerCompanyController");
const { protect, admin } = require("../../middlewares/authMiddleware");

const router = express.Router();
const uploadMiddleware = multer({ storage: multer.memoryStorage() });
// partner api routes

router.get("/", getPartnerCompanies);
router.get("/admin/all", protect, admin, getAdminPartnerCompanies);
router.post(
  "/",
  protect,
  admin,
  uploadMiddleware.single("logo"),
  createPartnerCompany,
);
router.delete("/:id", protect, admin, deletePartnerCompany);

module.exports = router;
