const Banner = require("../../models/bannerModel");
const { uploadImage, deleteImageByUrl } = require("../../utils/cloudinary");

const listBanners = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Banner.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Banner.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getBannerById = async (id) => Banner.findById(id).lean();

const createBanner = async (payload) => {
  if (payload.bgImage) {
    payload.bgImage = await uploadImage(payload.bgImage, "banners");
  }

  return Banner.create(payload);
};

const updateBanner = async (id, payload) => {
  const existing = await Banner.findById(id).lean();
  if (!existing) return null;

  if (
    payload.bgImage &&
    existing.bgImage &&
    existing.bgImage !== payload.bgImage
  ) {
    await deleteImageByUrl(existing.bgImage);
  }

  if (payload.bgImage) {
    payload.bgImage = await uploadImage(payload.bgImage, "banners");
  }

  return Banner.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
};

const deleteBanner = async (id) => {
  const existing = await Banner.findById(id);
  if (!existing) return null;

  if (existing.bgImage) {
    await deleteImageByUrl(existing.bgImage);
  }

  return Banner.findByIdAndDelete(id);
};

module.exports = {
  listBanners,
  getBannerById,
  createBanner,
  updateBanner,
  deleteBanner,
};
