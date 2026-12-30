const PartnerCompany = require("../../models/partnerCompanyModel");
const { uploadImage, deleteImageByUrl } = require("../../utils/cloudinary");

const listPartnerCompanies = async (filter = {}, options = {}) => {
  const { limit = 20, page = 1, sort = "displayOrder name" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    PartnerCompany.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    PartnerCompany.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    limit,
  };
};

const createPartnerCompany = async (payload) => {
  const data = {
    name: payload.name,
    website: payload.website || "",
    displayOrder: Number(payload.displayOrder || 0),
    isActive: payload.isActive !== false && payload.isActive !== "false",
  };

  if (payload.logo) {
    data.logoUrl = await uploadImage(payload.logo, "partner-companies");
  }

  return PartnerCompany.create(data);
};

const deletePartnerCompany = async (id) => {
  const existing = await PartnerCompany.findById(id);
  if (!existing) return null;

  if (existing.logoUrl) {
    await deleteImageByUrl(existing.logoUrl);
  }

  return PartnerCompany.findByIdAndDelete(id);
};

module.exports = {
  listPartnerCompanies,
  createPartnerCompany,
  deletePartnerCompany,
};
