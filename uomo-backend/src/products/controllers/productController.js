const asyncHandler = require("express-async-handler");
const productService = require("../services/productService");
const csvService = require("../services/productCsvService");
const httpError = require("../../utils/httpError");
const { parseListOptions, assertObjectId } = require("../../utils/query");
const { sendCsv } = require("../../utils/csv");

const clampLimit = (value) => Math.min(Math.max(Number(value) || 10, 1), 50);

const getAllProducts = asyncHandler(async (req, res) => {
  res.json(
    await productService.listPublicProducts(
      req.query,
      // The shop page loads the catalog once and filters it in the browser
      parseListOptions(req.query, { maxLimit: 1000 }),
    ),
  );
});

const getProduct = asyncHandler(async (req, res) => {
  res.json(
    await productService.findPublicProduct({
      _id: assertObjectId(req.params.id, "product"),
    }),
  );
});

const getProductBySlug = asyncHandler(async (req, res) => {
  res.json(
    await productService.findPublicProduct({
      slug: req.params.slug.toLowerCase(),
    }),
  );
});

const getProductVariants = asyncHandler(async (req, res) => {
  const product = await productService.findPublicProduct({
    _id: assertObjectId(req.params.id, "product"),
  });
  res.json(product.variants);
});

const getTopSellingProducts = asyncHandler(async (req, res) => {
  res.json({
    items: await productService.getTopSellingProducts(
      clampLimit(req.query.limit),
    ),
  });
});

const getLatestProducts = asyncHandler(async (req, res) => {
  res.json({
    items: await productService.getLatestProducts(clampLimit(req.query.limit)),
  });
});

const listAdminProducts = asyncHandler(async (req, res) => {
  res.json(
    await productService.listAdminProducts(
      req.query,
      parseListOptions(req.query),
      req.user,
    ),
  );
});

const getAdminProduct = asyncHandler(async (req, res) => {
  res.json(
    await productService.getAdminProduct(
      assertObjectId(req.params.id),
      req.user,
    ),
  );
});

const createProduct = asyncHandler(async (req, res) => {
  res.status(201).json(await productService.createProduct(req.body, req.user));
});

const updateProduct = asyncHandler(async (req, res) => {
  res.json(
    await productService.updateProduct(
      assertObjectId(req.params.id),
      req.body,
      req.user,
    ),
  );
});

const duplicateProduct = asyncHandler(async (req, res) => {
  res
    .status(201)
    .json(
      await productService.duplicateProduct(
        assertObjectId(req.params.id),
        req.user,
      ),
    );
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(assertObjectId(req.params.id), req.user);
  res.json({ message: "Product removed" });
});

const bulkUpdateProducts = asyncHandler(async (req, res) => {
  res.json({ updated: await productService.bulkUpdate(req.body, req.user) });
});

const exportProducts = asyncHandler(async (req, res) => {
  sendCsv(
    res,
    "products.csv",
    await csvService.exportProducts(req.query, req.user),
  );
});

const importProducts = asyncHandler(async (req, res) => {
  if (!req.file) throw httpError(400, "Choose a CSV file");
  res.json(
    await csvService.importProducts(
      req.file.buffer,
      { dryRun: req.body.dryRun === "true" },
      req.user,
    ),
  );
});

module.exports = {
  getAllProducts,
  getProduct,
  getProductBySlug,
  getProductVariants,
  getTopSellingProducts,
  getLatestProducts,
  listAdminProducts,
  getAdminProduct,
  createProduct,
  updateProduct,
  duplicateProduct,
  deleteProduct,
  bulkUpdateProducts,
  exportProducts,
  importProducts,
};
