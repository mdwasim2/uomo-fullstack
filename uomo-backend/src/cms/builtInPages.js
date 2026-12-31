/**
 * Pages the storefront draws itself. The dashboard can change their heading,
 * introduction, banner and search texts, and add sections below. They have a
 * Page record only once someone edits them; the storefront falls back to these.
 */
const BUILT_IN_PAGES = [
  {
    slug: "shop",
    title: "Shop all",
    description: "Browse every product by category, size, color and price.",
    // The shop has its own layouts, so only its search texts can be changed
    seoOnly: true,
  },
  {
    slug: "categories",
    title: "Categories",
    description: "Browse every category in one place.",
  },
  {
    slug: "collection",
    title: "Collections",
    description: "Edits put together by the store.",
  },
  {
    slug: "lookbook",
    title: "Lookbook",
    description: "The latest pieces, photographed large.",
  },
  {
    slug: "journal",
    title: "Journal",
    description: "Stories, styling and news from the store.",
  },
  {
    slug: "faq",
    title: "Frequently asked questions",
    description: "Answers about ordering, delivery, payment and returns.",
  },
  {
    slug: "contact",
    title: "Contact us",
    description: "Send a message, call or visit us.",
  },
  {
    slug: "store-locator",
    title: "Find a store",
    description: "Addresses, opening hours and directions.",
  },
];

const findBuiltIn = (slug) => BUILT_IN_PAGES.find((item) => item.slug === slug);

module.exports = { BUILT_IN_PAGES, findBuiltIn };
