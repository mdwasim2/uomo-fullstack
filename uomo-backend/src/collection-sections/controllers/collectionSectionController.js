const asyncHandler = require("express-async-handler");
const { parseListOptions } = require("../../utils/query");
const collectionSectionService = require("../services/collectionSectionService");

const getAllCollectionSections = asyncHandler(async (req, res) => {
  const params = parseListOptions(req.query, {
    limit: 20,
    maxLimit: 1000,
    sort: "displayOrder",
  });
  const filter = {};

  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  if (req.query.isHot !== undefined) {
    filter.isHot = req.query.isHot === "true";
  }

  const result = await collectionSectionService.listCollectionSections(
    filter,
    params,
  );
  res.json(result);
});

const getCollectionSection = asyncHandler(async (req, res) => {
  const section = await collectionSectionService.getCollectionSectionById(
    req.params.id,
  );
  if (!section) {
    res.status(404);
    throw new Error("Collection section not found");
  }

  res.json(section);
});

const createCollectionSection = asyncHandler(async (req, res) => {
  const section = await collectionSectionService.createCollectionSection(
    req.body,
  );
  res.status(201).json(section);
});

const updateCollectionSection = asyncHandler(async (req, res) => {
  const section = await collectionSectionService.updateCollectionSection(
    req.params.id,
    req.body,
  );
  if (!section) {
    res.status(404);
    throw new Error("Collection section not found");
  }

  res.json(section);
});

const deleteCollectionSection = asyncHandler(async (req, res) => {
  const section = await collectionSectionService.deleteCollectionSection(
    req.params.id,
  );
  if (!section) {
    res.status(404);
    throw new Error("Collection section not found");
  }

  res.json({ message: "Collection section removed" });
});

module.exports = {
  getAllCollectionSections,
  getCollectionSection,
  createCollectionSection,
  updateCollectionSection,
  deleteCollectionSection,
};
