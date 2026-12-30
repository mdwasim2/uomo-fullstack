const asyncHandler = require("express-async-handler");
const bannerService = require("../services/bannerService");

const getAllBanners = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await bannerService.listBanners(filter, params);
  res.json(result);
});

const getBanner = asyncHandler(async (req, res) => {
  const banner = await bannerService.getBannerById(req.params.id);
  if (!banner) {
    res.status(404);
    throw new Error("Banner not found");
  }
  res.json(banner);
});

const createBanner = asyncHandler(async (req, res) => {
  if (req.file) req.body.bgImage = req.file;

  const banner = await bannerService.createBanner(req.body);
  res.status(201).json(banner);
});

const updateBanner = asyncHandler(async (req, res) => {
  if (req.file) req.body.bgImage = req.file;

  const banner = await bannerService.updateBanner(req.params.id, req.body);
  if (!banner) {
    res.status(404);
    throw new Error("Banner not found");
  }
  res.json(banner);
});

const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await bannerService.deleteBanner(req.params.id);
  if (!banner) {
    res.status(404);
    throw new Error("Banner not found");
  }
  res.json({ message: "Banner removed" });
});

module.exports = {
  getAllBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner,
};
