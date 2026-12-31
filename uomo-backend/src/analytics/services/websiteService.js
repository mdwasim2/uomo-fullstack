const Page = require("../../models/pageModel");
const Category = require("../../models/categoryModel");
const Journal = require("../../models/journalModel");
const Media = require("../../models/mediaModel");
const SiteContent = require("../../models/siteContentModel");
const ActivityLog = require("../../models/activityLogModel");
const { hasPermission } = require("../../utils/permissions");

const REAL_PAGES = { kind: { $ne: "builtin" } };

const recentChanges = async (can) => {
  const latest = (Model, filter = {}) =>
    Model.find(filter).sort("-updatedAt").limit(5).lean();
  const [pages, posts, categories, site] = await Promise.all([
    can("pages.manage") ? latest(Page) : [],
    can("content.manage") ? latest(Journal) : [],
    can("categories.manage") ? latest(Category) : [],
    can("home.manage") ? SiteContent.find({ key: "home" }).lean() : [],
  ]);
  const row = (type, link) => (doc) => ({
    type,
    title: doc.title || "Homepage",
    link: typeof link === "function" ? link(doc) : link,
    updatedAt: doc.updatedAt,
  });
  return [
    ...pages.map(row("Page", (doc) => `/website/pages/${doc._id}`)),
    ...posts.map(row("Journal", (doc) => `/website/journal/${doc._id}`)),
    ...categories.map(row("Category", "/categories")),
    ...site.map(row("Homepage", "/website/home")),
  ]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 6);
};

/** The state of the website, limited to what the user may open. */
const getWebsite = async (user) => {
  const can = (key) => hasPermission(user, key);
  const when = (permission, query) => (can(permission) ? query() : null);
  const [pages, categories, posts, media, home, recent, activity] =
    await Promise.all([
      when("pages.manage", async () => {
        const [total, published, waiting] = await Promise.all([
          Page.countDocuments(REAL_PAGES),
          Page.countDocuments({ ...REAL_PAGES, status: "published" }),
          Page.countDocuments({ status: "published", draft: { $ne: null } }),
        ]);
        return { total, published, waiting };
      }),
      when("categories.manage", async () => {
        const [total, active] = await Promise.all([
          Category.countDocuments(),
          Category.countDocuments({ isActive: true }),
        ]);
        return { total, active };
      }),
      when("content.manage", async () => {
        const [total, published] = await Promise.all([
          Journal.countDocuments(),
          Journal.countDocuments({ isActive: true }),
        ]);
        return { total, published };
      }),
      when("media.manage", async () => {
        const [row] = await Media.aggregate([
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              size: { $sum: "$size" },
              withoutAlt: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $ne: ["$kind", "file"] },
                        { $eq: [{ $ifNull: ["$alt", ""] }, ""] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ]);
        return {
          total: row?.total || 0,
          size: row?.size || 0,
          withoutAlt: row?.withoutAlt || 0,
        };
      }),
      when("home.manage", async () => {
        const saved = await SiteContent.findOne({ key: "home" })
          .select("draft publishedAt")
          .lean();
        return {
          hasDraft: Boolean(saved?.draft),
          publishedAt: saved?.publishedAt || null,
        };
      }),
      recentChanges(can),
      when("activity.view", () =>
        ActivityLog.find()
          .select("userName action subject createdAt")
          .sort("-createdAt")
          .limit(6)
          .lean(),
      ),
    ]);
  return { pages, categories, posts, media, home, recent, activity };
};

module.exports = { getWebsite };
