const express = require("express");
const {
  getPartnerCompanies,
  getAdminPartnerCompanies,
  createPartnerCompany,
  deletePartnerCompany,
} = require("../controllers/partnerCompanyController");
const {
  protect,
  can,
  guardPublish,
} = require("../../middlewares/authMiddleware");
const { imageUpload } = require("../../middlewares/upload");

const Model = require("../../models/partnerCompanyModel");

const router = express.Router();
const guard = guardPublish(Model);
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
  guard,
  createPartnerCompany,
);
router.delete(
  "/:id",
  protect,
  can("content.manage"),
  guard,
  deletePartnerCompany,
);

module.exports = router;
