const express = require("express");
const c = require("../controllers/cmsController");
const validate = require("../../middlewares/validate");
const {
  protect,
  can,
  dashboardUser,
} = require("../../middlewares/authMiddleware");
const { homeSchema } = require("../schemas/homeSchema");
const { z, objectId } = require("../schemas/common");

const router = express.Router();
const edit = [protect, can("content.manage")];

const pageFields = {
  title: z.string().trim().min(1, "Enter a title").max(160),
  slug: z.string().trim().max(160).optional(),
  content: z.string().max(200000).optional(),
  status: z.enum(["draft", "published"]).optional(),
  isListed: z.boolean().optional(),
  seo: z
    .object({
      title: z.string().trim().max(120).default(""),
      description: z.string().trim().max(320).default(""),
    })
    .optional(),
};

const faqFields = {
  question: z.string().trim().min(1, "Enter a question").max(300),
  answer: z.string().trim().min(1, "Enter an answer").max(3000),
  group: z.string().trim().max(60).optional(),
  isActive: z.boolean().optional(),
};

// Public
router.get("/settings", c.getSettings);
router.get("/home", c.getHome);
router.get("/pages", c.getPublishedPages);
router.get("/pages/slug/:slug", c.getPublishedPage);
router.get("/faqs", c.getFaqs);

// Dashboard
router.get("/admin/settings", protect, dashboardUser, c.getSettingsForEditing);
// Permission depends on which groups are sent; the controller checks it
router.put("/admin/settings", protect, c.updateSettings);

router.get("/admin/home", edit, c.getHomeDraft);
router.put("/admin/home/draft", edit, validate(homeSchema), c.saveHomeDraft);
router.delete("/admin/home/draft", edit, c.discardHomeDraft);
router.post("/admin/home/publish", edit, validate(homeSchema), c.publishHome);
router.post("/admin/home/preview", edit, validate(homeSchema), c.previewHome);

router.get("/admin/pages", edit, c.listPages);
router.post("/admin/pages", edit, validate(z.object(pageFields)), c.createPage);
router.get("/admin/pages/:id", edit, c.getPage);
router.put(
  "/admin/pages/:id",
  edit,
  validate(z.object(pageFields).partial()),
  c.updatePage,
);
router.delete("/admin/pages/:id", edit, c.deletePage);

router.get("/admin/faqs", edit, c.listFaqs);
router.post("/admin/faqs", edit, validate(z.object(faqFields)), c.createFaq);
router.put(
  "/admin/faqs/order",
  edit,
  validate(z.object({ ids: z.array(objectId).max(500) })),
  c.reorderFaqs,
);
router.put(
  "/admin/faqs/:id",
  edit,
  validate(z.object(faqFields).partial()),
  c.updateFaq,
);
router.delete("/admin/faqs/:id", edit, c.deleteFaq);

module.exports = router;
