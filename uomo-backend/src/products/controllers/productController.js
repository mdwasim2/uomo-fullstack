const asyncHandler = require("express-async-handler");
const productService = require("../services/productService");
const brandService = require("../../brands/services/brandService");

const getAllProducts = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.query.category) filter.category = req.query.category;
  if (req.query.slug) filter.slug = req.query.slug;
  if (req.query.search)
    filter.name = { $regex: req.query.search, $options: "i" };
  if (req.query.size) filter["variants.size"] = req.query.size;
  if (req.query.color) filter["variants.color"] = req.query.color;
  if (req.query.brand) filter.brand = req.query.brand;

  const priceFilter = {};
  if (req.query.minPrice) priceFilter.$gte = Number(req.query.minPrice);
  if (req.query.maxPrice) priceFilter.$lte = Number(req.query.maxPrice);
  if (Object.keys(priceFilter).length > 0) {
    filter.price = priceFilter;
  } else if (req.query.price) {
    filter.price = Number(req.query.price);
  }

  if (req.query.wish === "true") {
    filter.isWish = true;
  } else if (req.query.wish === "false") {
    filter.isWish = false;
  }

  if (req.query.ram) filter["specs.ram"] = req.query.ram;
  if (req.query.storage) filter["specs.storage"] = req.query.storage;

  if (req.user?.role === "merchant") {
    filter.merchant = req.user.id;
  }

  const result = await productService.listProducts(filter, params);
  res.json(result);
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json(product);
});

const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json(product);
});

const createProduct = asyncHandler(async (req, res) => {
  if (req.files && req.files.length) {
    req.body.images = req.files;
  }

  // Admin can create products without merchant field
  if (req.user && req.user.role === "admin" && !req.body.merchant) {
    req.body.merchant = req.user.id;
  }

  // Validate brand if request contains brand id
  if (req.body.brand) {
    const brand = await brandService.getBrandById(req.body.brand);
    if (!brand || brand.status !== "approved") {
      res.status(400);
      throw new Error("Brand must be approved before assigning to a product");
    }
    req.body.brand = brand.name;
  }

  const product = await productService.createProduct(req.body);
  res.status(201).json(product);
});

const updateProduct = asyncHandler(async (req, res) => {
  if (req.files && req.files.length) {
    req.body.images = req.files;
  }

  const existing = await productService.getProductById(req.params.id);
  if (!existing) {
    res.status(404);
    throw new Error("Product not found");
  }

  if (
    req.user.role === "merchant" &&
    existing.merchant?.toString() !== req.user.id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to update this product");
  }

  const product =
    req.user.role === "merchant"
      ? await productService.updateProductByMerchant(
          req.params.id,
          req.user.id,
          req.body,
        )
      : await productService.updateProduct(req.params.id, req.body);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json(product);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const existing = await productService.getProductById(req.params.id);
  if (!existing) {
    res.status(404);
    throw new Error("Product not found");
  }

  if (
    req.user.role === "merchant" &&
    existing.merchant?.toString() !== req.user.id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to delete this product");
  }

  const product =
    req.user.role === "merchant"
      ? await productService.deleteProductByMerchant(req.params.id, req.user.id)
      : await productService.deleteProduct(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json({ message: "Product removed" });
});

const createMerchantProduct = asyncHandler(async (req, res) => {
  if (req.files && req.files.length) {
    req.body.images = req.files;
  }

  const productData = {
    ...req.body,
    merchant: req.user._id, // Merchant creating the product
    isActive: false, // Merchant products require admin activation
  };

  const product = await productService.createProduct(productData);
  res.status(201).json(product);
});

const getMerchantProducts = asyncHandler(async (req, res) => {
  const params = {
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    sort: req.query.sort || "-createdAt",
  };
  const filter = {};

  if (req.query.category) filter.category = req.query.category;
  if (req.query.search)
    filter.name = { $regex: req.query.search, $options: "i" };
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await productService.getProductsByMerchant(
    req.user._id,
    filter,
    params,
  );
  res.json(result);
});

const getMerchantProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductByIdAndMerchant(
    req.params.id,
    req.user._id,
  );
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json(product);
});

const updateMerchantProduct = asyncHandler(async (req, res) => {
  if (req.files && req.files.length) {
    req.body.images = req.files;
  }

  const product = await productService.updateProductByMerchant(
    req.params.id,
    req.user._id,
    req.body,
  );
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json(product);
});

const deleteMerchantProduct = asyncHandler(async (req, res) => {
  const product = await productService.deleteProductByMerchant(
    req.params.id,
    req.user._id,
  );
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ message: "Product removed" });
});

const getProductVariants = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const variants = await productService.getVariantsByProduct(req.params.id);
  res.json(variants);
});

const getTopSellingProducts = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || 10;
  const products = await productService.getTopSellingProducts(limit);
  res.json({ items: products });
});

const getLatestProducts = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || 10;
  const products = await productService.getLatestProducts(limit);
  res.json({ items: products });
});

const addProductVariant = asyncHandler(async (req, res) => {
  const existing = await productService.getProductById(req.params.id);
  if (!existing) {
    res.status(404);
    throw new Error("Product not found");
  }

  if (
    req.user.role === "merchant" &&
    existing.merchant.toString() !== req.user.id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to add variant for this product");
  }

  if (req.files && req.files.length) {
    req.body.images = req.files;
  }

  const variant = await productService.addVariant(req.params.id, req.body);
  res.status(201).json(variant);
});

const updateProductVariant = asyncHandler(async (req, res) => {
  const variant = await productService.getVariantById(req.params.variantId);
  if (!variant || variant.product.toString() !== req.params.id) {
    res.status(404);
    throw new Error("Variant not found for product");
  }

  const product = await productService.getProductById(req.params.id);
  if (
    req.user.role === "merchant" &&
    product.merchant.toString() !== req.user.id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to update this variant");
  }

  if (req.files && req.files.length) {
    req.body.images = req.files;
  }

  const updated = await productService.updateVariant(
    req.params.variantId,
    req.body,
  );
  res.json(updated);
});

const deleteProductVariant = asyncHandler(async (req, res) => {
  const variant = await productService.getVariantById(req.params.variantId);
  if (!variant || variant.product.toString() !== req.params.id) {
    res.status(404);
    throw new Error("Variant not found for product");
  }

  const product = await productService.getProductById(req.params.id);
  if (
    req.user.role === "merchant" &&
    product.merchant.toString() !== req.user.id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to delete this variant");
  }

  await productService.removeVariant(req.params.id, req.params.variantId);
  res.json({ message: "Variant removed" });
});

const setProductSpecsController = asyncHandler(async (req, res) => {
  const product = await productService.setProductSpecs(req.params.id, req.body);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json(product);
});

module.exports = {
  getAllProducts,
  getProduct,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  createMerchantProduct,
  getMerchantProducts,
  getMerchantProduct,
  updateMerchantProduct,
  deleteMerchantProduct,
  getProductVariants,
  addProductVariant,
  updateProductVariant,
  deleteProductVariant,
  setProductSpecsController,
  getTopSellingProducts,
  getLatestProducts,
};
