const asyncHandler = require("express-async-handler");
const branchService = require("../services/branchService");

const getAllBranches = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.query.merchant) filter.merchant = req.query.merchant;
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await branchService.listBranches(filter, params);
  res.json(result);
});

const getStoreLocations = asyncHandler(async (req, res) => {
  const result = await branchService.listStoreLocations({
    search: req.query.search || "",
    city: req.query.city || "",
    country: req.query.country || "",
    limit: Number(req.query.limit) || 100,
  });

  res.json(result);
});

const getBranch = asyncHandler(async (req, res) => {
  const branch = await branchService.getBranchById(req.params.id);
  if (!branch) {
    res.status(404);
    throw new Error("Branch not found");
  }
  res.json(branch);
});

const createBranch = asyncHandler(async (req, res) => {
  const merchantId =
    req.user.role === "admin" ? req.body.merchant : req.user.id;

  if (!merchantId) {
    res.status(400);
    throw new Error("Merchant is required to create a branch");
  }

  const branchData = {
    ...req.body,
    merchant: merchantId,
  };

  const branch = await branchService.createBranch(branchData);
  res.status(201).json(branch);
});

const updateBranch = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (req.user.role !== "admin") {
    delete payload.merchant;
  }

  const branch = await branchService.updateBranch(req.params.id, payload);
  if (!branch) {
    res.status(404);
    throw new Error("Branch not found");
  }
  res.json(branch);
});

const deleteBranch = asyncHandler(async (req, res) => {
  const branch = await branchService.deleteBranch(req.params.id);
  if (!branch) {
    res.status(404);
    throw new Error("Branch not found");
  }
  res.json({ message: "Branch removed" });
});

const getMerchantBranches = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await branchService.getBranchesByMerchant(
    req.user.id,
    filter,
    params,
  );
  res.json(result);
});

module.exports = {
  getAllBranches,
  getStoreLocations,
  getBranch,
  createBranch,
  updateBranch,
  deleteBranch,
  getMerchantBranches,
};
