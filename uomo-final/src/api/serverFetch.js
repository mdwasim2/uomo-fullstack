/**
 * Data for server components. Next caches each answer and refreshes it in the
 * background after `revalidate` seconds, so edits in the dashboard reach the
 * site within about a minute without a new build.
 *
 * Lists come back empty when the API cannot be reached, so a page still
 * renders. Single items throw instead: Next then keeps serving the last good
 * version of the page rather than caching a wrong "not found".
 */
import { defaultSettings } from "@/lib/defaultSettings";
import { normalizeProduct } from "@/lib/product";

const API =
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5000/api";

const request = async (path, revalidate) => {
  const response = await fetch(`${API}${path}`, {
    next: { revalidate },
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 404 || response.status === 400) return null;
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
};

const fetchList = async (path, revalidate = 60) => {
  try {
    return (await request(path, revalidate))?.items ?? [];
  } catch (error) {
    console.error("Could not load", path, error.message);
    return [];
  }
};

// ── Site ──

export const fetchSettings = async () => {
  try {
    return (await request("/cms/settings", 30)) || defaultSettings;
  } catch (error) {
    console.error("Could not load settings:", error.message);
    return defaultSettings;
  }
};

/** `sections` with their products and posts, and `alts`: descriptions by image. */
export const fetchHome = async () => {
  try {
    return (await request("/cms/home", 30)) ?? { sections: [] };
  } catch (error) {
    console.error("Could not load the homepage:", error.message);
    return { sections: [] };
  }
};

export const fetchPages = () => fetchList("/cms/pages", 30);
export const fetchPage = (slug) =>
  request(`/cms/pages/slug/${encodeURIComponent(slug)}`, 30);

/**
 * What the dashboard changed about a page the storefront draws itself, or null.
 * These pages have texts of their own, so they also open without the API.
 */
export const fetchBuiltInPage = async (slug) => {
  try {
    return await fetchPage(slug);
  } catch (error) {
    console.error("Could not load the texts of", slug, error.message);
    return null;
  }
};
export const fetchFaqs = () => fetchList("/cms/faqs", 30);

// ── Catalog ──

export const fetchCategories = () =>
  fetchList("/categories?isActive=true&limit=200");

export const fetchCategoryBySlug = (slug) =>
  request(`/categories/slug/${encodeURIComponent(slug)}`, 60);

/** Categories with their subcategories, for menus. */
export const fetchCategoryTree = async () => {
  const [categories, subcategories] = await Promise.all([
    fetchCategories(),
    fetchList("/subcategories?isActive=true&limit=500&sort=title"),
  ]);
  return categories.map(({ _id, title, slug, image, imageAlt }) => ({
    _id,
    title,
    slug,
    imageAlt,
    image,
    children: subcategories
      .filter((item) => item.category?._id === _id)
      .map((item) => item.title),
  }));
};

export const fetchProducts = async ({ limit = 60, ...params } = {}) => {
  const query = new URLSearchParams({ limit, sort: "-createdAt", ...params });
  return (await fetchList(`/products?${query}`)).map(normalizeProduct);
};

export const fetchProductBySlug = async (slug) => {
  const product = await request(
    `/products/slug/${encodeURIComponent(slug)}`,
    60,
  );
  return (
    product && {
      ...normalizeProduct(product),
      relatedProducts: (product.relatedProducts || []).map(normalizeProduct),
    }
  );
};

export const fetchCollectionSections = async () =>
  (
    await fetchList(
      "/collection-sections?isActive=true&limit=50&sort=displayOrder",
    )
  ).map((item) => ({
    ...item,
    products: (item.productIds || [])
      .filter((product) => product?._id)
      .map(normalizeProduct),
  }));

// ── Journal ──

export const fetchJournals = () =>
  fetchList("/journals?isActive=true&limit=100&sort=-publishedAt", 120);
export const fetchJournalBySlug = (slug) =>
  request(`/journals/slug/${encodeURIComponent(slug)}`, 120);

/** Everything the home layout variants need, fetched together. */
export const fetchHomeVariantData = async () => {
  const [
    products,
    top,
    limited,
    categories,
    banners,
    deals,
    journals,
    partners,
  ] = await Promise.all([
    fetchProducts({ limit: 30 }),
    fetchList("/products/top-selling?limit=12", 300),
    fetchList("/limited-editions?isActive=true&limit=50&sort=order", 300),
    fetchCategories(),
    fetchList("/banners?isActive=true&limit=20&sort=-createdAt"),
    fetchList("/spring-collections?isActive=true&limit=20&sort=-createdAt"),
    fetchJournals(),
    fetchList("/partner-companies?isActive=true&limit=8", 600),
  ]);

  return {
    products,
    topProducts: top.map(normalizeProduct),
    limitedProducts: limited
      .map((item) => item?.product)
      .filter((item) => item?._id)
      .map(normalizeProduct),
    categories,
    images: [
      ...banners.map((item) => item.bgImage),
      ...products.map((item) => item.thumbnail),
    ].filter(Boolean),
    deal: deals[0] || null,
    journals,
    partners,
  };
};
