const { z, text, flag, link, imageUrl, group } = require("./common");

const hexColor = (fallback) =>
  z
    .string()
    .regex(/^#[0-9a-f]{6}$/i, "Use a color like #d6001c")
    .default(fallback);

const FONTS = [
  "Jost",
  "Inter",
  "DM Sans",
  "Work Sans",
  "Outfit",
  "Playfair Display",
  "Cormorant Garamond",
  "Libre Baskerville",
  "Hind Siliguri",
  "Noto Sans Bengali",
];

const id = (pattern, message) =>
  z.string().trim().regex(pattern, message).default("");

const menuLink = z.object({
  label: z.string().trim().min(1, "Every menu link needs a label").max(60),
  url: link,
});

const PAYMENT_KEYS = ["cod", "bank", "bkash", "nagad", "sslcommerz"];

const DEFAULT_PAYMENTS = [
  {
    key: "cod",
    label: "Cash on delivery",
    enabled: true,
    instructions: "Pay in cash when your order arrives.",
  },
  {
    key: "bank",
    label: "Direct bank transfer",
    enabled: true,
    instructions:
      "Transfer the total to our bank account and use your order number as the reference. We ship once the payment arrives.",
  },
  { key: "bkash", label: "bKash", enabled: false, instructions: "" },
  { key: "nagad", label: "Nagad", enabled: false, instructions: "" },
  {
    key: "sslcommerz",
    label: "Card or mobile banking",
    enabled: false,
    instructions: "You will be taken to SSLCommerz to pay securely.",
  },
];

const settingsSchema = z.object({
  store: group({
    name: z
      .string()
      .trim()
      .min(1, "Store name is required")
      .max(80)
      .default("Uomo"),
    logoUrl: imageUrl,
    faviconUrl: imageUrl,
    email: z.union([z.literal(""), z.email("Enter a valid email")]).default(""),
    phone: text(40),
    address: text(300),
    hours: text(200),
    // For the footer and search engines, when they differ from the name
    legalName: text(120),
    registration: text(120),
  }),
  announcement: group({
    enabled: flag(false),
    text: text(160),
    url: link,
  }),
  appearance: group({
    accentColor: hexColor("#d6001c"),
    inkColor: hexColor("#222222"),
    headingFont: z.enum(FONTS).default("Jost"),
    bodyFont: z.enum(FONTS).default("Jost"),
    shopLayout: z.number().int().min(0).max(11).default(0),
    productLayout: z.number().int().min(1).max(11).default(1),
    showNewsletterPopup: flag(true),
  }),
  header: group({
    sticky: flag(true),
    showSearch: flag(true),
    showWishlist: flag(true),
    menu: z
      .array(
        menuLink.extend({
          // The mega menu lists the store's categories
          showCategories: z.boolean().default(false),
          children: z.array(menuLink).max(20).default([]),
        }),
      )
      .max(10)
      .default([
        { label: "Home", url: "/", showCategories: false, children: [] },
        { label: "Shop", url: "/shop", showCategories: true, children: [] },
        {
          label: "Collection",
          url: "/collection",
          showCategories: false,
          children: [],
        },
        {
          label: "Journal",
          url: "/journal",
          showCategories: false,
          children: [],
        },
        { label: "About", url: "/about", showCategories: false, children: [] },
        {
          label: "Contact",
          url: "/contact",
          showCategories: false,
          children: [],
        },
      ]),
  }),
  footer: group({
    columns: z
      .array(
        z.object({
          title: z
            .string()
            .trim()
            .min(1, "Every footer column needs a title")
            .max(40),
          links: z.array(menuLink).max(12).default([]),
        }),
      )
      .max(4)
      .default([
        {
          title: "Company",
          links: [
            { label: "About us", url: "/about" },
            { label: "Journal", url: "/journal" },
            { label: "Contact us", url: "/contact" },
          ],
        },
        {
          title: "Shop",
          links: [
            { label: "Shop all", url: "/shop" },
            { label: "Categories", url: "/categories" },
            { label: "Collection", url: "/collection" },
            { label: "Lookbook", url: "/lookbook" },
          ],
        },
        {
          title: "Help",
          links: [
            { label: "FAQ", url: "/faq" },
            { label: "Track your order", url: "/cart/order-tracking" },
            { label: "My account", url: "/dashboard" },
            { label: "Find a store", url: "/store-locator" },
          ],
        },
      ]),
    showNewsletter: flag(true),
    newsletterText: text(200).default(
      "Be the first to hear about new arrivals and offers.",
    ),
    showPaymentIcons: flag(true),
    copyright: text(160),
  }),
  social: group({
    facebook: link,
    instagram: link,
    x: link,
    youtube: link,
    tiktok: link,
    pinterest: link,
    linkedin: link,
    whatsapp: link,
  }),
  seo: group({
    title: text(70).default("Uomo | Fashion, Accessories and Lifestyle"),
    description: text(200).default(
      "Shop Uomo for elevated fashion, fresh collections, featured products, and modern lifestyle essentials.",
    ),
    shareImage: imageUrl,
    allowIndexing: flag(true),
    googleVerification: text(120),
    bingVerification: text(120),
    xHandle: z
      .string()
      .trim()
      .regex(/^(@?\w{1,15})?$/, "Enter the name only, like @yourstore")
      .default(""),
  }),
  // These ids go into script addresses, so only their exact shape is allowed
  tracking: group({
    googleAnalyticsId: id(
      /^(G-[A-Z0-9]{4,20})?$/,
      "It looks like G-XXXXXXXXXX",
    ),
    googleTagManagerId: id(
      /^(GTM-[A-Z0-9]{4,12})?$/,
      "It looks like GTM-XXXXXXX",
    ),
    metaPixelId: id(/^(\d{8,20})?$/, "It is a number of about 16 digits"),
    askConsent: flag(true),
  }),
  checkout: group({
    guestCheckout: flag(true),
    payments: z
      .array(
        z.object({
          key: z.enum(PAYMENT_KEYS),
          label: z
            .string()
            .trim()
            .min(1, "Every payment method needs a name")
            .max(60),
          enabled: z.boolean().default(false),
          instructions: text(600),
        }),
      )
      .refine(
        (items) => new Set(items.map((item) => item.key)).size === items.length,
        "Each payment method can appear once",
      )
      .refine(
        (items) => items.some((item) => item.enabled),
        "Keep at least one payment method on",
      )
      .default(DEFAULT_PAYMENTS),
    returnsEnabled: flag(false),
    returnWindowDays: z.number().int().min(1).max(365).default(14),
  }),
});

module.exports = { settingsSchema, FONTS, PAYMENT_KEYS };
