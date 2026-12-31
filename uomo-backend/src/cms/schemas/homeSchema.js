const { z, text, flag, link, imageUrl, objectId } = require("./common");
const { cleanHtml } = require("../../utils/html");

const button = { buttonLabel: text(40), buttonUrl: link };
const limit = (fallback) => z.number().int().min(1).max(24).default(fallback);

const PRODUCT_SOURCES = [
  "newest",
  "bestsellers",
  "featured",
  "sale",
  "category",
  "manual",
];

/** Settings accepted by each section type. */
const SECTION_SETTINGS = {
  hero: {
    slides: z
      .array(
        z.object({
          image: imageUrl,
          // Optional cut-out placed over the background
          overlayImage: imageUrl,
          eyebrow: text(60),
          title: text(80),
          subtitle: text(80),
          align: z.enum(["left", "center", "right"]).default("left"),
          textColor: z.enum(["dark", "light"]).default("dark"),
          ...button,
        }),
      )
      .max(8)
      .default([]),
    autoplaySeconds: z.number().int().min(0).max(30).default(5),
  },
  categories: {
    eyebrow: text(40),
    title: text(80),
    limit: limit(4),
    // Empty means the first ones in the order set under Categories
    categoryIds: z.array(objectId).max(24).default([]),
  },
  productTabs: {
    title: text(80),
    limit: limit(8),
    showBestSellers: flag(true),
    ...button,
  },
  products: {
    title: text(80),
    source: z.enum(PRODUCT_SOURCES).default("newest"),
    category: text(100),
    productIds: z.array(objectId).max(24).default([]),
    layout: z.enum(["grid", "carousel"]).default("grid"),
    limit: limit(8),
    ...button,
  },
  deal: {
    image: imageUrl,
    eyebrow: text(60),
    title: text(80),
    subtitle: text(80),
    endsAt: z.string().max(40).default(""),
    ...button,
  },
  banners: {
    items: z
      .array(
        z.object({
          image: imageUrl,
          eyebrow: text(60),
          title: text(80),
          textColor: z.enum(["dark", "light"]).default("dark"),
          ...button,
        }),
      )
      .max(3)
      .default([]),
  },
  imageText: {
    image: imageUrl,
    title: text(100),
    text: text(1000),
    imageSide: z.enum(["left", "right"]).default("left"),
    ...button,
  },
  richText: {
    title: text(100),
    html: z.string().max(20000).default("").transform(cleanHtml),
  },
  reviews: { title: text(80), limit: limit(6) },
  benefits: {
    items: z
      .array(
        z.object({
          icon: z
            .enum([
              "truck",
              "shield",
              "headset",
              "return",
              "card",
              "gift",
              "store",
              "leaf",
            ])
            .default("truck"),
          title: text(60),
          text: text(140),
        }),
      )
      .max(4)
      .default([]),
  },
  testimonials: {
    title: text(80),
    items: z
      .array(
        z.object({
          quote: text(600),
          name: text(80),
          detail: text(80),
          image: imageUrl,
          rating: z.number().int().min(0).max(5).default(0),
        }),
      )
      .max(12)
      .default([]),
  },
  stats: {
    title: text(80),
    items: z
      .array(z.object({ value: text(20), label: text(60) }))
      .max(6)
      .default([]),
  },
  journal: { title: text(80), limit: limit(3) },
  faq: { title: text(80), limit: limit(6), group: text(60) },
  partners: { title: text(80) },
  gallery: { title: text(80), limit: limit(12) },
  newsletter: { title: text(80), text: text(200) },
};

const sectionSchema = z.discriminatedUnion(
  "type",
  Object.entries(SECTION_SETTINGS).map(([type, shape]) =>
    z.object({
      id: z.string().min(1).max(60),
      type: z.literal(type),
      visible: z.boolean().default(true),
      settings: z.object(shape).prefault({}),
    }),
  ),
);

/** The homepage and every other page are built from the same sections. */
const sectionsSchema = z
  .array(sectionSchema)
  .max(40)
  .refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    "Section ids must be unique",
  );

const homeSchema = z.object({ sections: sectionsSchema });

module.exports = { homeSchema, sectionsSchema, PRODUCT_SOURCES };
