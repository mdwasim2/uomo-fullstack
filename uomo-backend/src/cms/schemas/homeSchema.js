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

/** Settings accepted by each homepage section type. */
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
  categories: { eyebrow: text(40), title: text(80), limit: limit(4) },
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
  journal: { title: text(80), limit: limit(3) },
  faq: { title: text(80), limit: limit(6) },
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

const homeSchema = z.object({
  sections: z
    .array(sectionSchema)
    .max(40)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === items.length,
      "Section ids must be unique",
    ),
});

module.exports = { homeSchema, PRODUCT_SOURCES };
