const asyncHandler = require("express-async-handler");
const { parseListOptions } = require("../../utils/query");
const limitedEditionService = require("../services/limitedEditionService");

const getAllLimitedEditions = asyncHandler(async (req, res) => {
  const params = parseListOptions(req.query, {
    limit: 50,
    maxLimit: 1000,
    sort: "order",
  });
  const filter = {};

  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await limitedEditionService.listLimitedEditions(
    filter,
    params,
  );
  res.json(result);
});

const getLimitedEdition = asyncHandler(async (req, res) => {
  const item = await limitedEditionService.getLimitedEditionById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error("Limited edition item not found");
  }
  res.json(item);
});

const createLimitedEdition = asyncHandler(async (req, res) => {
  const item = await limitedEditionService.createLimitedEdition(req.body);
  res.status(201).json(item);
});

const updateLimitedEdition = asyncHandler(async (req, res) => {
  const item = await limitedEditionService.updateLimitedEdition(
    req.params.id,
    req.body,
  );
  if (!item) {
    res.status(404);
    throw new Error("Limited edition item not found");
  }
  res.json(item);
});

const deleteLimitedEdition = asyncHandler(async (req, res) => {
  const item = await limitedEditionService.deleteLimitedEdition(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error("Limited edition item not found");
  }
  res.json({ message: "Limited edition item removed" });
});

module.exports = {
  getAllLimitedEditions,
  getLimitedEdition,
  createLimitedEdition,
  updateLimitedEdition,
  deleteLimitedEdition,
};
