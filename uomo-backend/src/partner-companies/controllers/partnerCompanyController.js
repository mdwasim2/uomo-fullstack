const asyncHandler = require("express-async-handler");
const partnerCompanyService = require("../services/partnerCompanyService");

const getPartnerCompanies = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || 20;
  const page = Number(req.query.page) || 1;
  const sort = req.query.sort || "displayOrder name";

  const filter = {};
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await partnerCompanyService.listPartnerCompanies(filter, {
    limit,
    page,
    sort,
  });

  res.json(result);
});

const getAdminPartnerCompanies = asyncHandler(async (req, res) => {
  const result = await partnerCompanyService.listPartnerCompanies(
    {},
    {
      limit: Number(req.query.limit) || 100,
      page: Number(req.query.page) || 1,
      sort: req.query.sort || "displayOrder name",
    },
  );

  res.json(result);
});

const createPartnerCompany = asyncHandler(async (req, res) => {
  if (req.file) {
    req.body.logo = req.file;
  }

  const partnerCompany = await partnerCompanyService.createPartnerCompany(
    req.body,
  );

  res.status(201).json(partnerCompany);
});

const deletePartnerCompany = asyncHandler(async (req, res) => {
  const deleted = await partnerCompanyService.deletePartnerCompany(
    req.params.id,
  );
  if (!deleted) {
    res.status(404);
    throw new Error("Partner company not found");
  }

  res.json({ message: "Partner company removed" });
});

module.exports = {
  getPartnerCompanies,
  getAdminPartnerCompanies,
  createPartnerCompany,
  deletePartnerCompany,
};
