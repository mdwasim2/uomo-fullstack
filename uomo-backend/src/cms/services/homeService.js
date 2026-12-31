const mongoose = require("mongoose");
const SiteContent = require("../../models/siteContentModel");
const Banner = require("../../models/bannerModel");
const SpringCollection = require("../../models/springCollectionModel");
const Category = require("../../models/categoryModel");
const Product = require("../../models/productModel");
const Order = require("../../models/orderModel");
const Review = require("../../models/reviewModel");
const Journal = require("../../models/journalModel");
const Faq = require("../../models/faqModel");
const LimitedEdition = require("../../models/limitedEditionModel");
const PartnerCompany = require("../../models/partnerCompanyModel");
const DeliveryCharge = require("../../models/deliveryChargeModel");
const { homeSchema } = require("../schemas/homeSchema");
const { withSlug } = require("../../categories/services/categoryService");
const {
  findMedia,
  altTexts,
} = require("../../media/services/mediaInfoService");

const KEY = "home";

/**
 * The homepage before anyone edits it: the banners, deal and limited editions
 * already in the database, in the order the storefront used to hardcode.
 */
const buildDefault = async () => {
  const [banners, deal, limited, delivery] = await Promise.all([
    Banner.find({ isActive: true }).sort("-createdAt").limit(7).lean(),
    SpringCollection.findOne({ isActive: true }).sort("-createdAt").lean(),
    LimitedEdition.find({ isActive: true }).sort("order").limit(12).lean(),
    DeliveryCharge.findOne().sort({ createdAt: 1 }).lean(),
  ]);

  const benefits = [
    {
      icon: "card",
      title: "Cash on delivery",
      text: "Pay when your order arrives",
    },
  ];
  if (delivery?.freeShippingThreshold > 0) {
    benefits.unshift({
      icon: "truck",
      title: "Free delivery",
      text: `On orders over ৳${delivery.freeShippingThreshold.toLocaleString("en-US")}`,
    });
  }

  const sections = [
    {
      id: "hero",
      type: "hero",
      settings: {
        slides: banners.map((banner) => ({
          image: banner.bgImage,
          eyebrow: banner.title && banner.subtitle ? "New trend" : "",
          title: (banner.title || "").slice(0, 80),
          subtitle: (banner.subtitle || "").slice(0, 80),
          buttonLabel: banner.title && banner.subtitle ? "Discover more" : "",
          buttonUrl: "/shop",
        })),
      },
    },
    { id: "categories", type: "categories", settings: { eyebrow: "Hot list" } },
    {
      id: "trending",
      type: "productTabs",
      settings: {
        title: "Our trendy products",
        buttonLabel: "See all products",
        buttonUrl: "/shop",
      },
    },
    deal && {
      id: "deal",
      type: "deal",
      settings: {
        image: deal.bgImage,
        eyebrow: (deal.label || "").slice(0, 60),
        title: (deal.title || "").slice(0, 80),
        subtitle: (deal.subtitle || "").slice(0, 80),
        endsAt: deal.countdownEndDate?.toISOString() || "",
        buttonLabel: (deal.buttonText || "").slice(0, 40),
        buttonUrl: /^(\/|https?:)/.test(deal.buttonLink || "")
          ? deal.buttonLink
          : "/shop",
      },
    },
    limited.length > 0 && {
      id: "limited",
      type: "products",
      settings: {
        title: "Limited edition",
        source: "manual",
        layout: "carousel",
        limit: 12,
        productIds: limited.map((item) => String(item.product)),
      },
    },
    { id: "gallery", type: "gallery", settings: { title: "@uomo" } },
    { id: "benefits", type: "benefits", settings: { items: benefits } },
  ].filter(Boolean);

  return homeSchema.parse({ sections });
};

const loadDocument = async () => {
  const saved = await SiteContent.findOne({ key: KEY }).lean();
  if (saved) return saved;
  return { data: await buildDefault(), draft: null, publishedAt: null };
};

const PRODUCT_CARD =
  "name slug price compareAtPrice images category subcategory brand stock trackInventory variants rating reviewCount createdAt isFeatured";

const findProducts = (filter, limit, sort = "-createdAt") =>
  Product.find({ ...Product.publicFilter(), ...filter })
    .select(PRODUCT_CARD)
    .populate("variants")
    .sort(sort)
    .limit(limit)
    .lean();

/** Keep the order of `ids`, dropping products that are gone or hidden. */
const findProductsInOrder = async (ids, limit) => {
  const valid = ids.filter((id) => mongoose.isValidObjectId(id));
  const products = await findProducts(
    { _id: { $in: valid } },
    valid.length || 1,
  );
  const byId = new Map(products.map((item) => [String(item._id), item]));
  return valid
    .map((id) => byId.get(String(id)))
    .filter(Boolean)
    .slice(0, limit);
};

const findBestSellers = async (limit) => {
  const sold = await Order.aggregate([
    { $match: { status: { $nin: ["cancelled", "returned"] } } },
    { $unwind: "$items" },
    { $group: { _id: "$items.product", sold: { $sum: "$items.quantity" } } },
    { $sort: { sold: -1, _id: 1 } },
    { $limit: limit * 2 },
  ]);
  return findProductsInOrder(
    sold.map((item) => item._id),
    limit,
  );
};

const resolveProducts = ({ source, category, productIds, limit }) => {
  switch (source) {
    case "bestsellers":
      return findBestSellers(limit);
    case "featured":
      return findProducts({ isFeatured: true }, limit);
    case "sale":
      return findProducts(
        { $expr: { $gt: ["$compareAtPrice", "$price"] } },
        limit,
      );
    case "category":
      return category ? findProducts({ category }, limit) : [];
    case "manual":
      return findProductsInOrder(productIds, limit);
    default:
      return findProducts({}, limit);
  }
};

const resolvers = {
  categories: async ({ limit, categoryIds = [] }) => {
    const items = (
      await Category.find({ isActive: true })
        .select("title slug subtitle image imageAlt slotPosition displayOrder")
        .lean()
    ).map(withSlug);
    if (categoryIds.length) {
      return categoryIds
        .map((id) => items.find((item) => String(item._id) === id))
        .filter(Boolean);
    }
    // Categories given a homepage slot come first, in slot order
    const rank = (item) => item.slotPosition || 100 + (item.displayOrder || 0);
    return items.sort((a, b) => rank(a) - rank(b)).slice(0, limit);
  },
  productTabs: async ({ limit, showBestSellers }) => {
    const [newest, bestSellers] = await Promise.all([
      findProducts({}, Math.max(limit * 3, 24)),
      showBestSellers ? findBestSellers(limit) : [],
    ]);
    return { newest, bestSellers };
  },
  products: resolveProducts,
  reviews: ({ limit }) =>
    Review.find({ isHidden: { $ne: true }, rating: { $gte: 4 } })
      .select(
        "reviewerName rating comment createdAt product isVerifiedPurchase",
      )
      .populate("product", "name slug images")
      .sort("-isFeatured -createdAt")
      .limit(limit)
      .lean(),
  journal: ({ limit }) =>
    Journal.find({ isActive: true, publishedAt: { $lte: new Date() } })
      .select("title slug excerpt coverImage category author publishedAt")
      .sort("-publishedAt")
      .limit(limit)
      .lean(),
  faq: ({ limit, group }) =>
    Faq.find({ isActive: true, ...(group && { group }) })
      .select("question answer")
      .sort("displayOrder createdAt")
      .limit(limit)
      .lean(),
  partners: () =>
    PartnerCompany.find({ isActive: true })
      .sort("displayOrder")
      .limit(12)
      .lean(),
  gallery: ({ limit }) =>
    Product.find({ ...Product.publicFilter(), "images.0": { $exists: true } })
      .select("name slug images")
      .sort("createdAt")
      .limit(limit)
      .lean(),
};

/** Attach the records each section shows, so a page needs one request. */
const resolveSections = async (sections) =>
  Promise.all(
    sections.map(async (section) => ({
      ...section,
      data: resolvers[section.type]
        ? await resolvers[section.type](section.settings)
        : null,
    })),
  );

/** Sections as shoppers see them, with descriptions of their images. */
const presentSections = async (all) => {
  const sections = all.filter((section) => section.visible !== false);
  const [resolved, media] = await Promise.all([
    resolveSections(sections),
    findMedia(sections),
  ]);
  return { sections: resolved, alts: altTexts(media, sections) };
};

const getPublishedHome = async () =>
  presentSections((await loadDocument()).data.sections);

const getHomeForEditing = async () => {
  const saved = await loadDocument();
  return {
    sections: (saved.draft || saved.data).sections,
    hasDraft: Boolean(saved.draft),
    publishedAt: saved.publishedAt || null,
  };
};

const saveDraft = async (draft, userId) => {
  const saved = await loadDocument();
  await SiteContent.updateOne(
    { key: KEY },
    { $set: { draft, data: saved.data, updatedBy: userId } },
    { upsert: true },
  );
  return getHomeForEditing();
};

const publishHome = async (sections, userId) => {
  await SiteContent.updateOne(
    { key: KEY },
    {
      $set: {
        data: sections,
        draft: null,
        publishedAt: new Date(),
        updatedBy: userId,
      },
    },
    { upsert: true },
  );
  return getHomeForEditing();
};

const discardDraft = async () => {
  await SiteContent.updateOne({ key: KEY }, { $set: { draft: null } });
  return getHomeForEditing();
};

module.exports = {
  getPublishedHome,
  getHomeForEditing,
  saveDraft,
  publishHome,
  discardDraft,
  resolveSections,
  presentSections,
};
