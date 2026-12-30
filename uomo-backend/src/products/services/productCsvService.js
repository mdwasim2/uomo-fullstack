const Product = require("../../models/productModel");
const Category = require("../../models/categoryModel");
const Brand = require("../../models/brandModel");
const httpError = require("../../utils/httpError");
const { toCsv, parseCsv } = require("../../utils/csv");
const productService = require("./productService");

const COLUMNS = [
  "slug",
  "name",
  "sku",
  "barcode",
  "category",
  "subcategory",
  "brand",
  "regular_price",
  "sale_price",
  "cost_price",
  "stock",
  "low_stock_alert",
  "status",
  "featured",
  "tags",
  "images",
  "description",
  "variants",
];
const MAX_ROWS = 2000;

const exportProducts = async (query, user) => {
  const showCost = productService.canSeeCost(user);
  const products = await Product.find(
    productService.buildAdminFilter(query, user),
  )
    .select(showCost ? "+costPrice" : "")
    .sort("name")
    .lean();
  const rows = products.map((item) => ({
    slug: item.slug,
    name: item.name,
    sku: item.sku,
    barcode: item.barcode,
    category: item.category,
    subcategory: item.subcategory,
    brand: item.brand,
    regular_price:
      item.compareAtPrice > item.price ? item.compareAtPrice : item.price,
    sale_price: item.compareAtPrice > item.price ? item.price : "",
    cost_price: item.costPrice,
    stock: item.stock,
    low_stock_alert: item.lowStockThreshold,
    status: item.status || "published",
    featured: item.isFeatured ? "yes" : "no",
    tags: (item.tags || []).join("|"),
    images: (item.images || []).join("|"),
    description: item.description,
    variants: item.variants?.length || 0,
  }));
  return toCsv(
    rows,
    COLUMNS.filter((key) => key !== "cost_price" || showCost).map((key) => ({
      key,
    })),
  );
};

const splitList = (value) =>
  value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);

/** Turn a CSV row into a product payload. Empty cells leave a field alone. */
const readRow = (row, { categories, brands }) => {
  const errors = [];
  const payload = {};
  const number = (key, { whole } = {}) => {
    if (!row[key]) return undefined;
    const value = Number(row[key].replace(/,/g, ""));
    if (
      !Number.isFinite(value) ||
      value < 0 ||
      (whole && !Number.isInteger(value))
    ) {
      errors.push(`${key} is not a valid ${whole ? "whole " : ""}number`);
      return undefined;
    }
    return value;
  };

  ["name", "sku", "barcode", "description"].forEach((key) => {
    if (row[key]) payload[key] = row[key];
  });
  if (row.category) {
    if (categories.has(row.category)) payload.category = row.category;
    else errors.push(`there is no category called "${row.category}"`);
  }
  if (row.subcategory) payload.subcategory = row.subcategory;
  if (row.brand) {
    if (brands.has(row.brand)) payload.brand = row.brand;
    else errors.push(`there is no approved brand called "${row.brand}"`);
  }

  const regular = number("regular_price");
  const sale = number("sale_price");
  if (regular !== undefined) {
    if (sale !== undefined && sale >= regular) {
      errors.push("sale_price must be lower than regular_price");
    }
    payload.price = sale ?? regular;
    payload.compareAtPrice = sale !== undefined ? regular : 0;
  } else if (sale !== undefined) {
    errors.push("sale_price needs a regular_price");
  }
  const optional = {
    costPrice: number("cost_price"),
    stock: number("stock", { whole: true }),
    lowStockThreshold: number("low_stock_alert", { whole: true }),
  };
  Object.entries(optional).forEach(([key, value]) => {
    if (value !== undefined) payload[key] = value;
  });

  if (row.status) {
    if (["draft", "published"].includes(row.status))
      payload.status = row.status;
    else errors.push("status must be draft or published");
  }
  if (row.featured) payload.isFeatured = /^(yes|true|1)$/i.test(row.featured);
  if (row.tags) payload.tags = splitList(row.tags);
  if (row.images) {
    payload.images = splitList(row.images);
    if (payload.images.some((url) => !/^https?:\/\//.test(url))) {
      errors.push("images must be full web addresses separated by |");
    }
  }
  return { payload, errors };
};

const importProducts = async (buffer, { dryRun }, user) => {
  const rows = parseCsv(buffer.toString("utf8"));
  if (!rows.length) throw httpError(400, "That file has no products in it");
  if (rows.length > MAX_ROWS) {
    throw httpError(400, `Import at most ${MAX_ROWS} products at a time`);
  }
  if (!("name" in rows[0]) && !("slug" in rows[0])) {
    throw httpError(
      400,
      "The first row must hold column names such as name and slug",
    );
  }

  const [categoryTitles, brandNames] = await Promise.all([
    Category.distinct("title"),
    Brand.distinct("name", { status: "approved" }),
  ]);
  const lookups = {
    categories: new Set(categoryTitles),
    brands: new Set(brandNames),
  };
  const result = { created: 0, updated: 0, errors: [], dryRun };

  for (const [index, row] of rows.entries()) {
    // Row 1 is the header
    const line = index + 2;
    const { payload, errors } = readRow(row, lookups);
    const existing = row.slug
      ? await Product.findOne({ slug: row.slug.toLowerCase() })
          .select("_id")
          .lean()
      : null;
    if (!existing) {
      if (!payload.name) errors.push("name is missing");
      if (payload.price === undefined && !errors.length) {
        errors.push("regular_price is missing");
      }
      if (row.slug) payload.slug = row.slug;
      // New products wait for a person to check them
      payload.status = payload.status || "draft";
    }

    if (errors.length) {
      result.errors.push({
        line,
        name: row.name || row.slug,
        message: errors.join("; "),
      });
      continue;
    }
    try {
      if (!dryRun) {
        if (existing)
          await productService.updateProduct(existing._id, payload, user);
        else await productService.createProduct(payload, user);
      }
      result[existing ? "updated" : "created"] += 1;
    } catch (error) {
      result.errors.push({
        line,
        name: row.name || row.slug,
        message: error.message,
      });
    }
  }
  return result;
};

module.exports = { exportProducts, importProducts };
