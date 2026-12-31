const Page = require("../../models/pageModel");
const Category = require("../../models/categoryModel");
const Product = require("../../models/productModel");
const Journal = require("../../models/journalModel");
const { BUILT_IN_PAGES, findBuiltIn } = require("../builtInPages");
const { withSlug } = require("../../categories/services/categoryService");
const httpError = require("../../utils/httpError");
const { stripHtml } = require("../../utils/html");
const { assertObjectId } = require("../../utils/query");

const MODELS = {
  page: Page,
  category: Category,
  product: Product,
  journal: Journal,
};
const TITLE_MAX = 60;
const DESCRIPTION_MIN = 50;
const DESCRIPTION_MAX = 160;

const entry = (type, doc, path, fallback) => ({
  type,
  id: String(doc._id || doc.slug),
  name: doc.title || doc.name,
  path,
  title: doc.seo?.title || "",
  description: doc.seo?.description || "",
  // What search engines get while the field above is empty
  fallback: stripHtml(fallback).slice(0, DESCRIPTION_MAX),
});

/** Every public address, with the texts search engines see for it. */
const collect = async () => {
  const [pages, categories, products, journals] = await Promise.all([
    Page.find({ status: "published" })
      .select("kind title slug seo content isListed")
      .lean(),
    Category.find({ isActive: true })
      .select("title slug subtitle description seo")
      .lean(),
    Product.find(Product.publicFilter())
      .select("name slug seo description")
      .lean(),
    Journal.find({ isActive: true }).select("title slug excerpt seo").lean(),
  ]);
  const edited = new Map(
    pages
      .filter((page) => page.kind === "builtin")
      .map((page) => [page.slug, page]),
  );
  return [
    ...BUILT_IN_PAGES.map((item) =>
      entry(
        "builtin",
        // The address identifies these: most have no record yet
        {
          ...edited.get(item.slug),
          _id: item.slug,
          title: edited.get(item.slug)?.title || item.title,
        },
        `/${item.slug}`,
        item.description,
      ),
    ),
    ...pages
      .filter((page) => page.kind !== "builtin" && page.isListed !== false)
      .map((page) => entry("page", page, `/${page.slug}`, page.content)),
    ...categories.map(withSlug).map((item) =>
      entry(
        "category",
        item,
        `/category/${item.slug}`,
        item.description ||
          item.subtitle ||
          // The storefront writes this one itself
          `Shop ${item.title} by size, color and price.`,
      ),
    ),
    ...products.map((item) =>
      entry("product", item, `/shop-single/${item.slug}`, item.description),
    ),
    ...journals.map((item) =>
      entry("journal", item, `/journal/${item.slug}`, item.excerpt),
    ),
  ];
};

const withIssues = (entries) => {
  const seen = new Map();
  const titleOf = (item) => (item.title || item.name).trim().toLowerCase();
  entries.forEach((item) =>
    seen.set(titleOf(item), (seen.get(titleOf(item)) || 0) + 1),
  );
  return entries.map((item) => {
    const title = item.title || item.name;
    const description = item.description || item.fallback;
    const issues = [];
    if (title.length > TITLE_MAX) issues.push("Title is cut off");
    if (seen.get(titleOf(item)) > 1) issues.push("Same title as another page");
    if (!description) issues.push("No description");
    else if (description.length < DESCRIPTION_MIN)
      issues.push("Short description");
    else if (description.length > DESCRIPTION_MAX)
      issues.push("Description is cut off");
    return { ...item, issues };
  });
};

const listSeo = async ({ search, type, issues }, { page, limit, skip }) => {
  const all = withIssues(await collect());
  const words = String(search || "").toLowerCase();
  const items = all.filter(
    (item) =>
      (!type || item.type === type) &&
      (issues !== "true" || item.issues.length > 0) &&
      (!words || `${item.name} ${item.path}`.toLowerCase().includes(words)),
  );
  return {
    items: items.slice(skip, skip + limit),
    total: items.length,
    page,
    limit,
    counts: {
      all: all.length,
      issues: all.filter((item) => item.issues.length).length,
    },
  };
};

const updateBuiltIn = async (slug, seo) => {
  const definition = findBuiltIn(slug);
  if (!definition) throw httpError(404, "Page not found");
  const existing = await Page.findOne({ slug, kind: "builtin" }).lean();
  if (existing && existing.status !== "published") {
    throw httpError(
      409,
      "This page has a draft. Publish or reset it under Pages first.",
    );
  }
  if (existing) return updatePage(existing, seo);
  return Page.create({
    slug,
    kind: "builtin",
    title: definition.title,
    status: "published",
    publishedAt: new Date(),
    seo,
  });
};

const updatePage = async (page, { title, description }) => {
  const set = { "seo.title": title, "seo.description": description };
  // Publishing the waiting draft later must not bring the old texts back
  if (page.draft) {
    set["draft.seo.title"] = title;
    set["draft.seo.description"] = description;
  }
  return Page.findByIdAndUpdate(
    page._id,
    { $set: set },
    { returnDocument: "after" },
  ).lean();
};

/** Change only the search texts, so this needs no right to edit the record. */
const updateSeo = async (type, id, seo) => {
  let saved;
  if (type === "builtin") saved = await updateBuiltIn(id, seo);
  else {
    const Model = MODELS[type];
    if (!Model) throw httpError(404, "Unknown type");
    const doc = await Model.findById(assertObjectId(id)).lean();
    if (!doc) throw httpError(404, "Page not found");
    saved =
      type === "page"
        ? await updatePage(doc, seo)
        : await Model.findByIdAndUpdate(
            id,
            {
              $set: {
                "seo.title": seo.title,
                "seo.description": seo.description,
              },
            },
            { returnDocument: "after" },
          ).lean();
  }
  return { title: saved.title || saved.name, seo: saved.seo };
};

module.exports = { listSeo, updateSeo };
