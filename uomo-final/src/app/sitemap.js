import {
  fetchCategories,
  fetchJournals,
  fetchPages,
  fetchProducts,
} from "@/api/serverFetch";
import { productPath, shopPath } from "@/lib/product";
import { SITE_URL } from "@/lib/seo";

const FIXED = [
  "/",
  "/shop",
  "/categories",
  "/collection",
  "/lookbook",
  "/journal",
  "/about",
  "/faq",
  "/contact",
  "/store-locator",
];

// The address goes into XML, where "&" has a meaning of its own
const entry = (path, lastModified) => ({
  url: `${SITE_URL}${path}`.replaceAll("&", "&amp;"),
  ...(lastModified && { lastModified }),
});

const sitemap = async () => {
  const [products, categories, journals, pages] = await Promise.all([
    fetchProducts({ limit: 1000 }),
    fetchCategories(),
    fetchJournals(),
    fetchPages(),
  ]);

  return [
    ...FIXED.map((path) => entry(path)),
    ...categories.map((item) =>
      entry(shopPath({ category: item.title }), item.updatedAt),
    ),
    ...products.map((item) => entry(productPath(item), item.updatedAt)),
    ...journals.map((item) => entry(`/journal/${item.slug}`, item.updatedAt)),
    ...pages
      .filter((item) => item.isListed !== false && item.slug !== "about")
      .map((item) => entry(`/${item.slug}`, item.updatedAt)),
  ];
};

export default sitemap;
