const express = require("express");
const c = require("../controllers/cmsController");
const Faq = require("../../models/faqModel");
const validate = require("../../middlewares/validate");
const {
  protect,
  can,
  guardPublish,
  dashboardUser,
} = require("../../middlewares/authMiddleware");
const { homeSchema, sectionsSchema } = require("../schemas/homeSchema");
const { z, text, imageUrl, objectId } = require("../schemas/common");

const router = express.Router();
const editHome = [protect, can("home.manage")];
const editPages = [protect, can("pages.manage")];
const editFaqs = [protect, can("content.manage")];
const editSeo = [protect, can("seo.manage")];
const publish = can("content.publish");

const pageFields = {
  title: z.string().trim().min(1, "Enter a title").max(160),
  slug: z.string().trim().max(160).optional(),
  content: z.string().max(200000).optional(),
  status: z.enum(["draft", "published"]).optional(),
  isListed: z.boolean().optional(),
  banner: z
    .object({
      image: imageUrl,
      text: text(300),
      textColor: z.enum(["dark", "light"]).default("dark"),
    })
    .optional(),
  sections: sectionsSchema.optional(),
  seo: z
    .object({
      title: z.string().trim().max(120).default(""),
      description: z.string().trim().max(320).default(""),
      image: imageUrl,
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

router.get("/admin/home", editHome, c.getHomeDraft);
router.put(
  "/admin/home/draft",
  editHome,
  validate(homeSchema),
  c.saveHomeDraft,
);
router.delete("/admin/home/draft", editHome, c.discardHomeDraft);
router.post(
  "/admin/home/publish",
  editHome,
  publish,
  validate(homeSchema),
  c.publishHome,
);
router.post(
  "/admin/home/preview",
  editHome,
  validate(homeSchema),
  c.previewHome,
);

router.get("/admin/pages", editPages, c.listPages);
router.post(
  "/admin/pages",
  editPages,
  validate(z.object(pageFields)),
  c.createPage,
);
router.get("/admin/pages/builtin", editPages, c.listBuiltInPages);
router.post("/admin/pages/builtin/:slug", editPages, c.openBuiltInPage);
router.post(
  "/admin/pages/preview",
  editPages,
  validate(z.object(pageFields)),
  c.previewPage,
);
router.get("/admin/pages/:id", editPages, c.getPage);
router.put(
  "/admin/pages/:id",
  editPages,
  validate(z.object(pageFields).partial()),
  c.updatePage,
);
router.put(
  "/admin/pages/:id/draft",
  editPages,
  validate(z.object(pageFields).partial()),
  c.savePageDraft,
);
router.delete("/admin/pages/:id/draft", editPages, c.discardPageDraft);
router.delete("/admin/pages/:id", editPages, c.deletePage);

router.get("/admin/seo", editSeo, c.listSeo);
router.put(
  "/admin/seo/:type/:id",
  editSeo,
  validate(
    z.object({
      title: z.string().trim().max(120),
      description: z.string().trim().max(320),
    }),
  ),
  c.updateSeo,
);

router.get("/admin/faqs", editFaqs, c.listFaqs);
router.post(
  "/admin/faqs",
  editFaqs,
  validate(z.object(faqFields)),
  guardPublish(Faq),
  c.createFaq,
);
router.put(
  "/admin/faqs/order",
  editFaqs,
  publish,
  validate(z.object({ ids: z.array(objectId).max(500) })),
  c.reorderFaqs,
);
router.put(
  "/admin/faqs/:id",
  editFaqs,
  validate(z.object(faqFields).partial()),
  guardPublish(Faq),
  c.updateFaq,
);
router.delete("/admin/faqs/:id", editFaqs, guardPublish(Faq), c.deleteFaq);

module.exports = router;
