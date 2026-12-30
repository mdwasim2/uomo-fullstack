const express = require("express");
const { z } = require("zod");
const c = require("../controllers/productController");
const validate = require("../../middlewares/validate");
const { csvUpload } = require("../../middlewares/upload");
const {
  protect,
  can,
  canOrMerchant,
} = require("../../middlewares/authMiddleware");
const { objectId } = require("../../cms/schemas/common");

const router = express.Router();
const edit = [protect, canOrMerchant("products.manage")];

const text = (max) => z.string().trim().max(max);
const amount = z.number().min(0).max(100000000);
const count = z.number().int("Use a whole number").min(0).max(10000000);
const images = z
  .array(
    z.url({ protocol: /^https?$/, error: "Images must be uploaded first" }),
  )
  .max(20);

const productFields = z.object({
  name: text(200).min(1, "Enter a product name"),
  slug: text(200).optional(),
  description: z.string().max(100000).optional(),
  price: amount,
  compareAtPrice: amount.optional(),
  costPrice: amount.optional(),
  sku: text(80).optional(),
  barcode: text(80).optional(),
  trackInventory: z.boolean().optional(),
  stock: count.optional(),
  lowStockThreshold: count.optional(),
  images: images.optional(),
  brand: text(120).optional(),
  category: text(120).optional(),
  subcategory: text(120).optional(),
  status: z.enum(["draft", "published"]).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  tags: z.array(text(40).min(1)).max(30).optional(),
  attributes: z
    .array(
      z.object({
        name: text(60).min(1, "Name every detail"),
        value: text(300),
      }),
    )
    .max(30)
    .optional(),
  relatedProducts: z.array(objectId).max(12).optional(),
  seo: z
    .object({
      title: text(120).default(""),
      description: text(320).default(""),
    })
    .optional(),
  variants: z
    .array(
      z.object({
        _id: objectId.optional(),
        color: text(60).default(""),
        size: text(60).default(""),
        sku: text(80).default(""),
        price: amount.default(0),
        stock: count.optional(),
        images: images.optional(),
        isActive: z.boolean().default(true),
      }),
    )
    .max(200)
    .optional(),
});

// Dashboard
router.get("/admin", edit, c.listAdminProducts);
router.get("/admin/export", edit, c.exportProducts);
router.post(
  "/admin/import",
  protect,
  can("products.manage"),
  csvUpload,
  c.importProducts,
);
router.put(
  "/admin/bulk",
  edit,
  validate(
    z.object({
      ids: z.array(objectId).min(1).max(500),
      action: z.enum([
        "publish",
        "draft",
        "feature",
        "unfeature",
        "approve",
        "category",
        "delete",
      ]),
      category: text(120).optional(),
    }),
  ),
  c.bulkUpdateProducts,
);
router.get("/admin/:id", edit, c.getAdminProduct);
router.post("/", edit, validate(productFields), c.createProduct);
router.put("/:id", edit, validate(productFields.partial()), c.updateProduct);
router.post("/:id/duplicate", edit, c.duplicateProduct);
router.delete("/:id", edit, c.deleteProduct);

// Public
router.get("/top-selling", c.getTopSellingProducts);
router.get("/latest", c.getLatestProducts);
router.get("/", c.getAllProducts);
router.get("/slug/:slug", c.getProductBySlug);
router.get("/:id", c.getProduct);
router.get("/:id/variants", c.getProductVariants);

module.exports = router;
