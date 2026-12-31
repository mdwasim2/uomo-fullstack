const express = require("express");
const {
  getPartnerCompanies,
  getAdminPartnerCompanies,
  createPartnerCompany,
  deletePartnerCompany,
} = require("../controllers/partnerCompanyController");
const { protect, can } = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const router = express.Router();
// partner api routes

router.get("/", getPartnerCompanies);
router.get(
  "/admin/all",
  protect,
  can("content.manage"),
  getAdminPartnerCompanies,
);
router.post(
  "/",
  protect,
  can("content.manage"),
  imageUpload.single("logo"),
  createPartnerCompany,
);
router.delete("/:id", protect, can("content.manage"), deletePartnerCompany);

module.exports = router;
