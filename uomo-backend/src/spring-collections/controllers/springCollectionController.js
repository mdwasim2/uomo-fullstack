const asyncHandler = require("express-async-handler");
const { parseListOptions } = require("../../utils/query");
const springCollectionService = require("../services/springCollectionService");

const getAllSpringCollections = asyncHandler(async (req, res) => {
  const params = parseListOptions(req.query, {
    limit: 20,
    maxLimit: 1000,
    sort: "-createdAt",
  });
  const filter = {};

  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await springCollectionService.listSpringCollections(
    filter,
    params,
  );
  res.json(result);
});

const getSpringCollection = asyncHandler(async (req, res) => {
  const springCollection =
    await springCollectionService.getSpringCollectionById(req.params.id);
  if (!springCollection) {
    res.status(404);
    throw new Error("Spring collection not found");
  }
  res.json(springCollection);
});

const createSpringCollection = asyncHandler(async (req, res) => {
  if (req.file) req.body.bgImage = req.file;

  const springCollection = await springCollectionService.createSpringCollection(
    req.body,
  );
  res.status(201).json(springCollection);
});

const updateSpringCollection = asyncHandler(async (req, res) => {
  if (req.file) req.body.bgImage = req.file;

  const springCollection = await springCollectionService.updateSpringCollection(
    req.params.id,
    req.body,
  );
  if (!springCollection) {
    res.status(404);
    throw new Error("Spring collection not found");
  }
  res.json(springCollection);
});

const deleteSpringCollection = asyncHandler(async (req, res) => {
  const springCollection = await springCollectionService.deleteSpringCollection(
    req.params.id,
  );
  if (!springCollection) {
    res.status(404);
    throw new Error("Spring collection not found");
  }
  res.json({ message: "Spring collection removed" });
});

module.exports = {
  getAllSpringCollections,
  getSpringCollection,
  createSpringCollection,
  updateSpringCollection,
  deleteSpringCollection,
};
