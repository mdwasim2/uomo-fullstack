const asyncHandler = require("express-async-handler");
const settingsService = require("../services/settingsService");
const homeService = require("../services/homeService");
const pageService = require("../services/pageService");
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

/** Each group of settings belongs to one of two permissions. */
const CONTENT_GROUPS = [
  "announcement",
  "appearance",
  "header",
  "footer",
  "social",
];

const updateSettings = asyncHandler(async (req, res) => {
  const groups = Object.keys(req.body || {}).filter(
    (key) => key in settingsSchema.shape,
  );
  if (!groups.length) throw httpError(400, "Nothing to save");

  groups.forEach((key) => {
    const needed = CONTENT_GROUPS.includes(key)
      ? "content.manage"
      : "settings.manage";
    if (!hasPermission(req.user, needed)) {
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
  res.json({
    sections: await homeService.resolveSections(
      req.body.sections.filter((section) => section.visible),
    ),
  });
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

const createPage = asyncHandler(async (req, res) => {
  res.status(201).json(await pageService.savePage(null, req.body, req.user.id));
});

const updatePage = asyncHandler(async (req, res) => {
  res.json(
    await pageService.savePage(
      assertObjectId(req.params.id),
      req.body,
      req.user.id,
    ),
  );
});

const deletePage = asyncHandler(async (req, res) => {
  await pageService.deletePage(assertObjectId(req.params.id));
  res.json({ message: "Page deleted" });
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
    { new: true, runValidators: true },
  ).lean();
  if (!faq) throw httpError(404, "Question not found");
  res.json(faq);
});

const deleteFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.findByIdAndDelete(assertObjectId(req.params.id));
  if (!faq) throw httpError(404, "Question not found");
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
