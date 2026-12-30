const Page = require("../../models/pageModel");
const httpError = require("../../utils/httpError");
const { cleanHtml } = require("../../utils/html");
const { contains, uniqueSlug, slugify } = require("../../utils/query");

// Paths the storefront already uses; a page there could never open
const RESERVED = new Set([
  "api",
  "blog",
  "cart",
  "categories",
  "collection",
  "coming-soon",
  "contact",
  "dashboard",
  "elements",
  "faq",
  "home",
  "journal",
  "layouts",
  "login-register",
  "logout",
  "lookbook",
  "lost-password",
  "preview",
  "product-layouts",
  "reset-password",
  "shop",
  "shop-single",
  "store-locator",
  "404",
]);

const listPages = async ({ search, status }, { page, limit, skip, sort }) => {
  const filter = {};
  if (search) filter.title = contains(search);
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    Page.find(filter)
      .select("-content")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Page.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

/** Unlisted pages open by link; the storefront leaves them out of its lists. */
const listPublished = () =>
  Page.find({ status: "published" })
    .select("title slug isListed updatedAt")
    .sort("title")
    .lean();

const getPublishedPage = async (slug) => {
  const page = await Page.findOne({
    slug: String(slug).toLowerCase(),
    status: "published",
  })
    .select("-updatedBy")
    .lean();
  if (!page) throw httpError(404, "Page not found");
  return page;
};

const getPage = async (id) => {
  const page = await Page.findById(id).lean();
  if (!page) throw httpError(404, "Page not found");
  return page;
};

const resolveSlug = async (payload, existing) => {
  if (existing && !payload.slug) return existing.slug;
  const slug = slugify(payload.slug || payload.title);
  if (!slug) throw httpError(400, "Enter a URL using letters or numbers");
  if (RESERVED.has(slug)) {
    throw httpError(400, `/${slug} is used by the store. Choose another URL.`);
  }
  // A typed URL must be exactly what was asked for; a generated one may shift
  if (payload.slug) {
    const clash = await Page.exists({ slug, _id: { $ne: existing?._id } });
    if (clash) throw httpError(409, `Another page already uses /${slug}`);
    return slug;
  }
  return uniqueSlug(Page, slug, existing?._id);
};

const savePage = async (id, payload, userId) => {
  const existing = id ? await getPage(id) : null;
  const data = {
    ...payload,
    slug: await resolveSlug(payload, existing),
    updatedBy: userId,
  };
  if (payload.content !== undefined) data.content = cleanHtml(payload.content);
  if (payload.status === "published" && !existing?.publishedAt) {
    data.publishedAt = new Date();
  }
  if (!existing) return Page.create(data);
  return Page.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();
};

const deletePage = async (id) => {
  const page = await Page.findByIdAndDelete(id);
  if (!page) throw httpError(404, "Page not found");
};

module.exports = {
  listPages,
  listPublished,
  getPublishedPage,
  getPage,
  savePage,
  deletePage,
};
