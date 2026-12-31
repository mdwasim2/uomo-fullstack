const asyncHandler = require("express-async-handler");
const { parseListOptions } = require("../../utils/query");
const httpError = require("../../utils/httpError");
const branchService = require("../services/branchService");

const getAllBranches = asyncHandler(async (req, res) => {
  const params = parseListOptions(req.query, {
    limit: 20,
    maxLimit: 1000,
    sort: "-createdAt",
  });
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

/** Merchants may only change their own branches. */
const assertCanEdit = async (req) => {
  if (req.user.role !== "merchant") return;
  const branch = await branchService.getBranchById(req.params.id);
  const owner = branch?.merchant?._id || branch?.merchant;
  if (String(owner) !== String(req.user.id)) {
    throw httpError(403, "You can only change your own stores");
  }
};

const createBranch = asyncHandler(async (req, res) => {
  const merchantId =
    req.user.role === "merchant"
      ? req.user.id
      : req.body.merchant || req.user.id;

  const branchData = {
    ...req.body,
    merchant: merchantId,
  };

  const branch = await branchService.createBranch(branchData);
  res.status(201).json(branch);
});

const updateBranch = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (req.user.role === "merchant") delete payload.merchant;
  await assertCanEdit(req);

  const branch = await branchService.updateBranch(req.params.id, payload);
  if (!branch) {
    res.status(404);
    throw new Error("Branch not found");
  }
  res.json(branch);
});

const deleteBranch = asyncHandler(async (req, res) => {
  await assertCanEdit(req);
  const branch = await branchService.deleteBranch(req.params.id);
  if (!branch) {
    res.status(404);
    throw new Error("Branch not found");
  }
  res.json({ message: "Branch removed" });
});

const getMerchantBranches = asyncHandler(async (req, res) => {
  const params = parseListOptions(req.query, {
    limit: 20,
    maxLimit: 1000,
    sort: "-createdAt",
  });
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
