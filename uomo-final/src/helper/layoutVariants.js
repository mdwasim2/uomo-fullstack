// Layout definitions for the /home, /shop, /product-layouts and /blog variants.
// Each page is one renderer plus one entry here, so adding a layout means
// adding an entry instead of a new page.

const c = (type, options = {}) => ({ type, ...options });

export const homeVariants = {
  2: {
    name: "Classic Boutique",
    bg: "#f5efe9",
    accent: "#b9a16b",
    hero: c("split", {
      eyebrow: "New season",
      title: "Hello New Season",
      text: "Fresh silhouettes in easy, breathable fabrics.",
    }),
    sections: [
      c("banners", { count: 2 }),
      c("carousel", { title: "Best Selling", source: "top" }),
      c("categories", { title: "Shop by Category", shape: "circle" }),
      c("imageBanner", { title: "New Season", dark: true }),
      c("carousel", { title: "Latest Products" }),
      c("blog"),
      c("brands"),
    ],
  },
  3: {
    name: "Full Screen",
    bg: "#eef0ec",
    accent: "#5d6b57",
    hero: c("full", {
      eyebrow: "Evening edit",
      title: "Dressed for the Night",
    }),
    sections: [
      c("categories", { title: "You Might Like", shape: "tile" }),
      c("deal"),
      c("banners", { count: 2, tall: true }),
      c("grid", { title: "Featured Products", cols: 4 }),
      c("gallery"),
    ],
  },
  4: {
    name: "The Classics",
    bg: "#f1ece2",
    accent: "#8a5a2b",
    hero: c("boxed", {
      eyebrow: "Everyday staples",
      title: "The Classics",
      text: "The pieces you will reach for every week.",
    }),
    sections: [
      c("carousel", { title: "Trending", source: "top" }),
      c("banners", { count: 3 }),
      c("reviews"),
      c("carousel", { title: "The Inside Collection" }),
      c("carousel", {
        title: "Limited Edition",
        source: "limited",
        dark: true,
      }),
      c("blog"),
    ],
  },
  5: {
    name: "Better Things",
    bg: "#e9eef2",
    accent: "#2f5d7c",
    hero: c("editorial", {
      eyebrow: "Considered design",
      title: "Better Things, Better Made",
    }),
    sections: [
      c("categories", { title: "Top Categories", shape: "circle" }),
      c("carousel", { title: "Our Top Collection" }),
      c("lookbook"),
      c("carousel", { title: "Best Sellers", source: "top" }),
      c("deal"),
      c("blog"),
      c("services"),
      c("newsletter"),
    ],
  },
  6: {
    name: "Masonry",
    bg: "#f7f7f5",
    accent: "#222222",
    hero: c("mosaic", { title: "Blouses & Tops" }),
    sections: [c("masonry", { title: "New Season, New Trends" }), c("gallery")],
  },
  7: {
    name: "Sportswear",
    bg: "#ececec",
    accent: "#d6001c",
    hero: c("split", {
      reverse: true,
      eyebrow: "Just landed",
      title: "Coats, Shoes, Accessories",
    }),
    sections: [
      c("grid", { title: "Trending Products", cols: 4, source: "top" }),
      c("gridBanner", { title: "Move Freely" }),
      c("lookbook"),
      c("gridBanner", { title: "Elements of Style", reverse: true }),
      c("services"),
    ],
  },
  8: {
    name: "Three Doors",
    bg: "#ffffff",
    accent: "#222222",
    hero: c("panels"),
    sections: [],
  },
  9: {
    name: "Interior",
    bg: "#f3efe8",
    accent: "#7a6a4f",
    hero: c("boxed", { eyebrow: "Quiet details", title: "Texture and Tone" }),
    sections: [
      c("mosaicCategories"),
      c("carousel", { title: "Best Selling Products", source: "top" }),
      c("lookbook"),
      c("blog"),
      c("brands"),
      c("gallery"),
      c("services"),
    ],
  },
  10: {
    name: "Studio",
    bg: "#e8e6ef",
    accent: "#5a4b8a",
    hero: c("showcase"),
    sections: [
      c("brands"),
      c("banners", { count: 2 }),
      c("carousel", { title: "Trending Now", source: "top" }),
      c("imageBanner", { title: "Studio Collection", dark: true }),
      c("banners", { count: 3 }),
      c("lookbook"),
      c("carousel", { title: "Best Sellers" }),
      c("blog"),
    ],
  },
  11: {
    name: "Department Store",
    bg: "#eef3f8",
    accent: "#1f5fbf",
    hero: c("sidebar", { title: "Everything in One Place" }),
    sections: [
      c("carousel", { title: "Top Picks", source: "top" }),
      c("banners", { count: 3 }),
      c("categories", { title: "Featured Categories", shape: "card" }),
      c("grid", { title: "Best Sellers", cols: 5, source: "top" }),
      c("carousel", { title: "Just In" }),
      c("services"),
    ],
  },
  12: {
    name: "Market",
    bg: "#f7f5ee",
    accent: "#4c7a34",
    hero: c("search", {
      title: "Find It Fresh",
      text: "Search the whole store in one place.",
    }),
    sections: [
      c("services", { strip: true }),
      c("grid", { title: "Featured Products", cols: 5 }),
      c("categories", {
        title: "Shop by Category",
        shape: "circle",
        tint: true,
      }),
      c("carousel", { title: "Top Selling Products", source: "top" }),
      c("carousel", { title: "Lowest Prices", source: "cheap" }),
      c("blog"),
      c("newsletter"),
    ],
  },
  13: {
    name: "Eyewear",
    bg: "#fbe9e2",
    accent: "#c4532d",
    hero: c("editorial", {
      eyebrow: "Accessories",
      title: "The Finishing Touch",
    }),
    sections: [
      c("categories", { title: "Shop by Style", shape: "tile" }),
      c("banners", { count: 2 }),
      c("carousel", { title: "Most Popular", source: "top" }),
      c("carousel", { title: "New Arrivals" }),
      c("newsletter"),
      c("brands"),
      c("gallery"),
      c("services"),
    ],
  },
  14: {
    name: "Search First",
    bg: "#e6f1f1",
    accent: "#12777a",
    hero: c("search", { title: "What Are You Looking For?" }),
    sections: [
      c("categories", { title: "Shop by Categories", shape: "card" }),
      c("deal"),
      c("banners", { count: 3 }),
      c("grid", { title: "Featured Products", cols: 4 }),
      c("gridBanner", { title: "Everyday Essentials" }),
      c("blog"),
    ],
  },
  15: {
    name: "Natural",
    bg: "#f4ebe4",
    accent: "#a8694a",
    hero: c("full", { eyebrow: "Soft and simple", title: "Natural Ease" }),
    sections: [
      c("carousel", { title: "Featured Products" }),
      c("categories", { title: "Most Preferred Categories", shape: "circle" }),
      c("carousel", { title: "Most Popular Products", source: "top" }),
      c("lookbook"),
      c("blog"),
      c("brands"),
      c("gallery"),
    ],
  },
  16: {
    name: "Bold Outdoor",
    bg: "#1d1f21",
    accent: "#d6001c",
    hero: c("split", {
      dark: true,
      eyebrow: "Go further",
      title: "Built to Move",
    }),
    sections: [
      c("banners", { count: 3 }),
      c("grid", { title: "Most Popular Products", cols: 4, source: "top" }),
      c("imageBanner", { title: "Nothing Can Stop You", dark: true }),
      c("carousel", { title: "Our Equipment" }),
      c("blog"),
      c("services"),
    ],
  },
  17: {
    name: "Horizontal Panels",
    bg: "#ffffff",
    accent: "#222222",
    hero: c("panels", { source: "products" }),
    sections: [],
  },
  18: {
    name: "Timepiece",
    bg: "#f2f2f2",
    accent: "#9a7b3f",
    hero: c("showcase"),
    sections: [
      c("grid", { title: "Most Popular Products", cols: 3, source: "top" }),
      c("banners", { count: 2, tall: true }),
      c("imageBanner", { title: "New Arrivals" }),
      c("carousel", { title: "Trending" }),
      c("blog"),
      c("brands"),
    ],
  },
  19: {
    name: "Jewellery",
    bg: "#f8f0ee",
    accent: "#a5727a",
    hero: c("boxed", {
      reverse: true,
      eyebrow: "Just in",
      title: "Newest Arrivals",
    }),
    sections: [
      c("categories", { title: "Shop by Category", shape: "circle" }),
      c("carousel", { title: "Trendy Items", source: "top" }),
      c("banners", { count: 3 }),
      c("deal"),
      c("carousel", { title: "Best Selling" }),
      c("services"),
      c("gallery"),
    ],
  },
  20: {
    name: "Little Ones",
    bg: "#e8f4fb",
    accent: "#e07a5f",
    hero: c("mosaic", { title: "Made for Play" }),
    sections: [
      c("services", { strip: true }),
      c("categories", { title: "Shop by Categories", shape: "circle" }),
      c("carousel", { title: "Best Sellers", source: "top" }),
      c("banners", { count: 2, tall: true }),
      c("byCategory"),
      c("reviews"),
      c("gallery"),
    ],
  },
  21: {
    name: "Garden",
    bg: "#edf3e6",
    accent: "#55792f",
    hero: c("sidebar", { title: "Welcome the Summer" }),
    sections: [
      c("services", { strip: true }),
      c("carousel", { title: "Top Weekly Picks", source: "top" }),
      c("categories", { title: "Shop by Category", shape: "tile" }),
      c("gridBanner", { title: "New Arrivals" }),
      c("lookbook"),
      c("carousel", { title: "Best Selling" }),
      c("blog"),
    ],
  },
  22: {
    name: "One Product",
    bg: "#f0f0f0",
    accent: "#222222",
    hero: c("showcase", { full: true }),
    sections: [
      c("productStory"),
      c("imageBanner", {
        title: "Our Story",
        link: "/about",
        linkText: "READ MORE",
      }),
    ],
  },
};

// The shop at /shop, unless another layout is chosen in the dashboard
export const defaultShop = {
  name: "Default",
  header: "banner",
  filters: "drawer",
  cols: 4,
};

export const shopVariants = {
  1: { name: "Banner Top", header: "banner", filters: "drawer", cols: 4 },
  2: { name: "Sidebar Left", header: "banner", filters: "left", cols: 3 },
  3: {
    name: "Sidebar and Promo",
    header: "none",
    filters: "left",
    cols: 3,
    promo: true,
  },
  4: {
    name: "Sidebar and Slider",
    header: "none",
    filters: "left",
    cols: 3,
    slider: true,
  },
  5: { name: "List View", header: "none", filters: "left", view: "list" },
  6: { name: "Boxed Banner", header: "boxed", filters: "collapse", cols: 4 },
  7: {
    name: "Filter Bar",
    header: "dark",
    filters: "collapse",
    cols: 4,
    startOpen: true,
  },
  8: {
    name: "Category Strip",
    header: "categories",
    filters: "drawer",
    cols: 4,
  },
  9: { name: "Masonry", header: "banner", filters: "drawer", view: "masonry" },
  10: {
    name: "Sidebar Right",
    header: "title",
    filters: "right",
    cols: 3,
    load: "pages",
  },
  11: {
    name: "Horizontal Scroll",
    header: "title",
    filters: "drawer",
    view: "horizontal",
  },
};

export const productLayouts = {
  1: { name: "Images Left", gallery: "left", details: "tabs" },
  2: { name: "Images Below", gallery: "bottom", details: "tabs", tinted: true },
  3: {
    name: "Full Width Slider",
    gallery: "wide",
    details: "tabs",
    stacked: true,
  },
  4: { name: "Image Grid", gallery: "grid", details: "tabs", sticky: true },
  5: {
    name: "Images Stacked",
    gallery: "stack",
    details: "inline",
    sticky: true,
  },
  6: { name: "Info First", gallery: "left", details: "tabs", reverse: true },
  7: { name: "Mosaic", gallery: "mosaic", details: "inline", sticky: true },
  8: { name: "Images Right", gallery: "right", details: "tabs" },
  9: { name: "Simple Slider", gallery: "slider", details: "tabs" },
  10: {
    name: "Image Carousel",
    gallery: "carousel",
    details: "tabs",
    stacked: true,
  },
  11: { name: "Accordion", gallery: "left", details: "accordion" },
};

export const blogVariants = {
  1: { name: "Large Images", layout: "large" },
  2: { name: "Three Columns", layout: "grid" },
  3: { name: "List and Sidebar", layout: "sidebar" },
};

const toLinks = (variants, base) =>
  Object.entries(variants).map(([id, { name }]) => ({
    name,
    link: `${base}/${id}`,
  }));

export const homeLinks = [
  { name: "Default", link: "/" },
  ...toLinks(homeVariants, "/home"),
];
export const shopLinks = [
  { name: "Default", link: "/shop" },
  ...toLinks(shopVariants, "/shop"),
];
export const productLinks = toLinks(productLayouts, "/product-layouts");
export const blogLinks = [
  { name: "Default", link: "/journal" },
  ...toLinks(blogVariants, "/blog"),
];
