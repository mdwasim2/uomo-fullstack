const asyncHandler = require("express-async-handler");
const settingsService = require("../services/settingsService");
const homeService = require("../services/homeService");
const pageService = require("../services/pageService");
const seoService = require("../services/seoService");
const { prepareHtml } = require("../../media/services/mediaInfoService");
const Faq = require("../../models/faqModel");
const httpError = require("../../utils/httpError");
const { hasPermission } = require("../../utils/permissions");
const { settingsSchema, FONTS } = require("../schemas/settingsSchema");
const { parseListOptions, assertObjectId } = require("../../utils/query");
const deliveryChargeService = require("../../delivery-charge/services/deliveryChargeService");

const publicCache = (res, seconds = 30) =>
  res.set("Cache-Control", `public, max-age=${seconds}`);

const getSettings = asyncHandler(async (_req, res) => {
  const [settings, delivery] = await Promise.all([
    settingsService.getSettings(),
    deliveryChargeService.getDeliveryChargeSettings(),
  ]);
  publicCache(res, 15);
  res.json({ ...settings, delivery });
});

const getSettingsForEditing = asyncHandler(async (_req, res) => {
  res.json({ settings: await settingsService.getSettings(), fonts: FONTS });
});

/** The permission each group of settings needs. */
const GROUP_PERMISSION = {
  announcement: "appearance.manage",
  appearance: "appearance.manage",
  header: "appearance.manage",
  footer: "appearance.manage",
  social: "appearance.manage",
  seo: "seo.manage",
  store: "settings.manage",
  checkout: "settings.manage",
  tracking: "settings.manage",
};

const assertMayPublish = (req) => {
  if (!hasPermission(req.user, "content.publish")) {
    throw httpError(403, "Someone with permission to publish has to do this");
  }
};

const updateSettings = asyncHandler(async (req, res) => {
  const groups = Object.keys(req.body || {}).filter(
    (key) => key in settingsSchema.shape,
  );
  if (!groups.length) throw httpError(400, "Nothing to save");

  groups.forEach((key) => {
    if (!hasPermission(req.user, GROUP_PERMISSION[key])) {
      throw httpError(403, "Your role does not allow this");
    }
  });

  const changes = Object.fromEntries(groups.map((key) => [key, req.body[key]]));
  res.json({
    settings: await settingsService.updateSettings(changes, req.user.id),
  });
});

const getHome = asyncHandler(async (_req, res) => {
  publicCache(res);
  res.json(await homeService.getPublishedHome());
});

const getHomeDraft = asyncHandler(async (_req, res) => {
  res.json(await homeService.getHomeForEditing());
});

const saveHomeDraft = asyncHandler(async (req, res) => {
  res.json(await homeService.saveDraft(req.body, req.user.id));
});

const publishHome = asyncHandler(async (req, res) => {
  res.json(await homeService.publishHome(req.body, req.user.id));
});

const discardHomeDraft = asyncHandler(async (_req, res) => {
  res.json(await homeService.discardDraft());
});

const previewHome = asyncHandler(async (req, res) => {
  res.json(await homeService.presentSections(req.body.sections));
});

const previewPage = asyncHandler(async (req, res) => {
  const page = { ...req.body, content: await prepareHtml(req.body.content) };
  res.json(await pageService.present(page));
});

const getPublishedPages = asyncHandler(async (_req, res) => {
  publicCache(res);
  res.json({ items: await pageService.listPublished() });
});

const getPublishedPage = asyncHandler(async (req, res) => {
  publicCache(res);
  res.json(await pageService.getPublishedPage(req.params.slug));
});

const listPages = asyncHandler(async (req, res) => {
  res.json(
    await pageService.listPages(
      req.query,
      parseListOptions(req.query, { sort: "-updatedAt" }),
    ),
  );
});

const getPage = asyncHandler(async (req, res) => {
  res.json(await pageService.getPage(assertObjectId(req.params.id)));
});

const listBuiltInPages = asyncHandler(async (_req, res) => {
  res.json({ items: await pageService.listBuiltIn() });
});

const openBuiltInPage = asyncHandler(async (req, res) => {
  res.json(await pageService.openBuiltIn(req.params.slug, req.user.id));
});

const createPage = asyncHandler(async (req, res) => {
  if (req.body.status === "published") assertMayPublish(req);
  res.status(201).json(await pageService.savePage(null, req.body, req.user.id));
});

const updatePage = asyncHandler(async (req, res) => {
  const id = assertObjectId(req.params.id);
  const existing = await pageService.getPage(id);
  // Taking a live page down is as visible as putting one up
  if (existing.status === "published" || req.body.status === "published") {
    assertMayPublish(req);
  }
  res.json(await pageService.savePage(id, req.body, req.user.id));
});

const savePageDraft = asyncHandler(async (req, res) => {
  res.json(
    await pageService.saveDraft(
      assertObjectId(req.params.id),
      req.body,
      req.user.id,
    ),
  );
});

const discardPageDraft = asyncHandler(async (req, res) => {
  res.json(await pageService.discardDraft(assertObjectId(req.params.id)));
});

const deletePage = asyncHandler(async (req, res) => {
  const id = assertObjectId(req.params.id);
  const existing = await pageService.getPage(id);
  if (existing.status === "published") assertMayPublish(req);
  await pageService.deletePage(id);
  res.locals.subject = existing.title;
  res.json({ message: "Page deleted" });
});

const listSeo = asyncHandler(async (req, res) => {
  res.json(
    await seoService.listSeo(
      req.query,
      parseListOptions(req.query, { limit: 25 }),
    ),
  );
});

const updateSeo = asyncHandler(async (req, res) => {
  res.json(
    await seoService.updateSeo(req.params.type, req.params.id, req.body),
  );
});

const getFaqs = asyncHandler(async (_req, res) => {
  publicCache(res);
  res.json({
    items: await Faq.find({ isActive: true })
      .select("question answer group")
      .sort("displayOrder createdAt")
      .lean(),
  });
});

const listFaqs = asyncHandler(async (_req, res) => {
  const items = await Faq.find().sort("displayOrder createdAt").lean();
  res.json({ items, total: items.length });
});

const createFaq = asyncHandler(async (req, res) => {
  const last = await Faq.findOne().sort("-displayOrder").lean();
  res.status(201).json(
    await Faq.create({
      ...req.body,
      displayOrder: (last?.displayOrder ?? -1) + 1,
    }),
  );
});

const updateFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.findByIdAndUpdate(
    assertObjectId(req.params.id),
    req.body,
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!faq) throw httpError(404, "Question not found");
  res.json(faq);
});

const deleteFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.findByIdAndDelete(assertObjectId(req.params.id));
  if (!faq) throw httpError(404, "Question not found");
  res.locals.subject = faq.question;
  res.json({ message: "Question deleted" });
});

const reorderFaqs = asyncHandler(async (req, res) => {
  await Faq.bulkWrite(
    req.body.ids.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { displayOrder: index } },
      },
    })),
  );
  res.json({ message: "Order saved" });
});

module.exports = {
  getSettings,
  getSettingsForEditing,
  updateSettings,
  getHome,
  getHomeDraft,
  saveHomeDraft,
  publishHome,
  discardHomeDraft,
  previewHome,
  previewPage,
  listBuiltInPages,
  openBuiltInPage,
  savePageDraft,
  discardPageDraft,
  listSeo,
  updateSeo,
  getPublishedPages,
  getPublishedPage,
  listPages,
  getPage,
  createPage,
  updatePage,
  deletePage,
  getFaqs,
  listFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  reorderFaqs,
};
