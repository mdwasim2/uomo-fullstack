const Page = require("../../models/pageModel");
const httpError = require("../../utils/httpError");
const { resolveSections } = require("./homeService");
const { BUILT_IN_PAGES, findBuiltIn } = require("../builtInPages");
const {
  findMedia,
  altTexts,
  prepareHtml,
} = require("../../media/services/mediaInfoService");
const { contains, uniqueSlug, slugify } = require("../../utils/query");

// Paths the storefront already uses; a page there could never open
const RESERVED = new Set([
  "api",
  "blog",
  "cart",
  "categories",
  "category",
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
  const filter = { kind: { $ne: "builtin" } };
  if (search) filter.title = contains(search);
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    Page.find(filter)
      .select("-content -sections")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Page.countDocuments(filter),
  ]);
  return {
    items: items.map(({ draft, ...item }) => ({
      ...item,
      hasDraft: Boolean(draft),
    })),
    total,
    page,
    limit,
  };
};

/** The storefront's own pages, with their record when they were edited. */
const listBuiltIn = async () => {
  const saved = await Page.find({ kind: "builtin" })
    .select("title slug status draft updatedAt")
    .lean();
  const bySlug = new Map(saved.map((item) => [item.slug, item]));
  return BUILT_IN_PAGES.map((item) => {
    const page = bySlug.get(item.slug);
    return {
      ...item,
      title: page?.title || item.title,
      _id: page?._id,
      status: page?.status,
      hasDraft: Boolean(page?.draft),
      updatedAt: page?.updatedAt,
    };
  });
};

/** Start editing a built-in page: its record begins with today's texts. */
const openBuiltIn = async (slug, userId) => {
  const definition = findBuiltIn(slug);
  if (!definition) throw httpError(404, "Page not found");
  return Page.findOneAndUpdate(
    { slug },
    {
      $setOnInsert: {
        slug,
        kind: "builtin",
        title: definition.title,
        status: "draft",
        seo: { title: "", description: definition.description, image: "" },
        updatedBy: userId,
      },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  ).lean();
};

/** Unlisted pages open by link; the storefront leaves them out of its lists. */
const listPublished = () =>
  Page.find({ status: "published", kind: { $ne: "builtin" } })
    .select("title slug isListed updatedAt")
    .sort("title")
    .lean();

/** A page as shoppers see it: sections filled in, images described. */
const present = async (page) => {
  const media = await findMedia([page.sections, page.banner, page.content]);
  const sections = await resolveSections(
    (page.sections || []).filter((section) => section.visible !== false),
  );
  return { ...page, sections, alts: altTexts(media, page) };
};

const getPublishedPage = async (value) => {
  const slug = String(value).toLowerCase();
  const find = (filter) =>
    Page.findOne({ ...filter, status: "published" })
      .select("-updatedBy -draft -previousSlugs")
      .lean();
  // The answer carries the current address, so the storefront can redirect
  const page = (await find({ slug })) || (await find({ previousSlugs: slug }));
  if (!page) throw httpError(404, "Page not found");
  return present(page);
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

const EDITABLE = [
  "title",
  "slug",
  "content",
  "banner",
  "sections",
  "isListed",
  "seo",
];
const pick = (source) =>
  Object.fromEntries(
    EDITABLE.filter((key) => source[key] !== undefined).map((key) => [
      key,
      source[key],
    ]),
  );

const prepare = async (payload, existing) => {
  const data = pick(payload);
  if (existing?.kind === "builtin") {
    delete data.slug;
    delete data.isListed;
  } else {
    data.slug = await resolveSlug(payload, existing);
  }
  if (data.content !== undefined)
    data.content = await prepareHtml(data.content);
  return data;
};

/**
 * Save the page itself. Publishing without other fields puts the waiting draft
 * live; anything saved here replaces that draft.
 */
const savePage = async (id, payload, userId) => {
  const existing = id ? await getPage(id) : null;
  const source = { ...existing?.draft, ...payload };
  const data = {
    ...(await prepare(source, existing)),
    ...(payload.status && { status: payload.status }),
    updatedBy: userId,
    draft: null,
  };
  if (payload.status === "published" && !existing?.publishedAt) {
    data.publishedAt = new Date();
  }
  if (!existing) return Page.create(data);

  const update = { $set: data };
  const hasMoved = data.slug && data.slug !== existing.slug;
  if (hasMoved) {
    // Whoever used the new address before must not redirect to the old one
    await Page.updateMany(
      { previousSlugs: data.slug },
      { $pull: { previousSlugs: data.slug } },
    );
    if (existing.publishedAt) {
      update.$addToSet = { previousSlugs: existing.slug };
    }
  }
  return Page.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
};

/** Keep changes to a live page aside until someone publishes them. */
const saveDraft = async (id, payload, userId) => {
  const existing = await getPage(id);
  if (existing.status !== "published") {
    return savePage(id, { ...payload, status: "draft" }, userId);
  }
  const draft = {
    ...pick(existing),
    ...existing.draft,
    ...(await prepare(payload, existing)),
  };
  return Page.findByIdAndUpdate(
    id,
    { $set: { draft, updatedBy: userId } },
    { returnDocument: "after" },
  ).lean();
};

const discardDraft = async (id) => {
  await getPage(id);
  return Page.findByIdAndUpdate(
    id,
    { $set: { draft: null } },
    { returnDocument: "after" },
  ).lean();
};

const deletePage = async (id) => {
  const page = await Page.findByIdAndDelete(id);
  if (!page) throw httpError(404, "Page not found");
  return page;
};

module.exports = {
  listPages,
  listBuiltIn,
  openBuiltIn,
  listPublished,
  getPublishedPage,
  present,
  getPage,
  savePage,
  saveDraft,
  discardDraft,
  deletePage,
};
