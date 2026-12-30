/**
 * Server-side data fetching helpers using Next.js native fetch with caching.
 *
 * Use these in Server Components or generateMetadata to pre-fetch public data.
 * Next.js deduplicates identical fetch() calls within the same render pass and
 * caches responses according to the `next.revalidate` value (ISR).
 *
 * For user-specific/authenticated data (cart, orders, profile) keep using
 * the axios-based apiInstans + React Query hooks on the client.
 */

const API =
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5000/api";

const normalizeProduct = (product) => {
  const thumbnail =
    (Array.isArray(product?.images) && product.images[0]) ||
    product?.image ||
    "";
  return {
    ...product,
    id: product?._id,
    title: product?.name || "",
    thumbnail,
    images:
      Array.isArray(product?.images) && product.images.length > 0
        ? product.images
        : thumbnail
          ? [thumbnail]
          : [],
    rating: Number(product?.rating || 0),
    tags: Array.isArray(product?.tags) ? product.tags : [],
    sku: product?.slug || product?._id,
  };
};

const safeFetch = async (url, options = {}) => {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
};

/**
 * Fetch all active banners — cached for 60 seconds (ISR).
 */
export const fetchBanners = async () => {
  const data = await safeFetch(
    `${API}/banners?isActive=true&limit=20&page=1&sort=-createdAt`,
    { next: { revalidate: 60 } },
  );
  return data?.items ?? data ?? [];
};

/**
 * Fetch all active categories — cached for 5 minutes.
 */
export const fetchCategories = async () => {
  const data = await safeFetch(
    `${API}/categories?isActive=true&limit=1000&sort=slotPosition`,
    { next: { revalidate: 300 } },
  );
  return data?.items ?? data ?? [];
};

/**
 * Fetch home products (latest 30) — cached for 60 seconds.
 */
export const fetchHomeProducts = async () => {
  const data = await safeFetch(
    `${API}/products?limit=30&page=1&sort=-createdAt`,
    { next: { revalidate: 60 } },
  );
  const items = data?.items ?? data ?? [];
  return Array.isArray(items) ? items.map(normalizeProduct) : [];
};

/**
 * Fetch the best sellers — cached for 5 minutes.
 * The endpoint omits slug and variants, so pass the products already fetched
 * and matches are taken from there.
 */
export const fetchTopProducts = async (products = []) => {
  const data = await safeFetch(`${API}/products/top-selling?limit=12`, {
    next: { revalidate: 300 },
  });
  const byId = new Map(products.map((item) => [item.id, item]));
  return (Array.isArray(data?.items) ? data.items : [])
    .map((item) => byId.get(item._id))
    .filter(Boolean);
};

/**
 * Fetch all products — cached for 60 seconds.
 * @param {string} search - optional search term
 */
export const fetchAllProducts = async (search = "") => {
  const params = new URLSearchParams({
    limit: "1000",
    page: "1",
    sort: "-createdAt",
    ...(search ? { search } : {}),
  });
  const data = await safeFetch(`${API}/products?${params}`, {
    next: { revalidate: 60 },
  });
  const items = data?.items ?? data ?? [];
  return Array.isArray(items) ? items.map(normalizeProduct) : [];
};

/**
 * Fetch a single product by ID — cached for 60 seconds.
 * @param {string} id
 */
export const fetchProductById = async (id) => {
  const data = await safeFetch(`${API}/products/${id}`, {
    next: { revalidate: 60 },
  });
  return data ? normalizeProduct(data) : null;
};

/**
 * Fetch all active spring collections — cached for 5 minutes.
 */
export const fetchSpringCollections = async () => {
  const data = await safeFetch(
    `${API}/spring-collections?isActive=true&limit=20&page=1&sort=-createdAt`,
    { next: { revalidate: 300 } },
  );
  return data?.items ?? data ?? [];
};

/**
 * Fetch all active collection sections — cached for 5 minutes.
 */
export const fetchCollectionSections = async () => {
  const data = await safeFetch(
    `${API}/collection-sections?isActive=true&limit=50&page=1&sort=displayOrder`,
    { next: { revalidate: 300 } },
  );
  const items = data?.items ?? data ?? [];
  return Array.isArray(items)
    ? items.map((item) => ({
        ...item,
        productIds: Array.isArray(item?.productIds)
          ? item.productIds.map(normalizeProduct)
          : [],
      }))
    : [];
};

/**
 * Fetch all active journals — cached for 2 minutes.
 */
export const fetchJournals = async () => {
  const data = await safeFetch(
    `${API}/journals?isActive=true&limit=100&page=1&sort=-publishedAt`,
    { next: { revalidate: 120 } },
  );
  return data?.items ?? data ?? [];
};

/**
 * Fetch a single journal by slug — cached for 2 minutes.
 * @param {string} slug
 */
export const fetchJournalBySlug = async (slug) => {
  if (!slug) return null;
  const data = await safeFetch(
    `${API}/journals/slug/${encodeURIComponent(slug)}`,
    {
      next: { revalidate: 120 },
    },
  );
  return data ?? null;
};

/**
 * Fetch all active limited editions — cached for 5 minutes.
 */
export const fetchLimitedEditions = async () => {
  const data = await safeFetch(
    `${API}/limited-editions?isActive=true&limit=50&page=1&sort=order`,
    { next: { revalidate: 300 } },
  );
  return data?.items ?? data ?? [];
};

/**
 * Fetch partner companies — cached for 10 minutes.
 * @param {number} limit
 */
export const fetchPartnerCompanies = async (limit = 6) => {
  const data = await safeFetch(`${API}/partner-companies?limit=${limit}`, {
    next: { revalidate: 600 },
  });
  return data?.items ?? data ?? [];
};

/**
 * Fetch store locations — cached for 5 minutes.
 * @param {string} search
 */
export const fetchStoreLocations = async (search = "") => {
  const params = new URLSearchParams({ ...(search ? { search } : {}) });
  const url = `${API}/branches${params.toString() ? `?${params}` : ""}`;
  const data = await safeFetch(url, { next: { revalidate: 300 } });
  return data?.items ?? data ?? [];
};

/**
 * Everything the home layout variants need, fetched together.
 */
export const fetchHomeVariantData = async () => {
  const [
    products,
    topSelling,
    limited,
    categories,
    banners,
    springCollections,
    journals,
    partners,
  ] = await Promise.all([
    fetchHomeProducts(),
    safeFetch(`${API}/products/top-selling?limit=12`, {
      next: { revalidate: 300 },
    }),
    fetchLimitedEditions(),
    fetchCategories(),
    fetchBanners(),
    fetchSpringCollections(),
    fetchJournals(),
    fetchPartnerCompanies(8),
  ]);

  const asArray = (value) => (Array.isArray(value) ? value : []);

  // top-selling omits slug and variants, so look the products up in the full list
  const byId = new Map(products.map((item) => [item.id, item]));
  const topProducts = asArray(topSelling?.items)
    .map((item) => byId.get(item._id))
    .filter(Boolean);

  const productImages = products.map((item) => item.thumbnail);
  const images = [
    ...asArray(banners).map((item) => item.bgImage),
    ...productImages,
  ].filter(Boolean);

  return {
    products,
    topProducts,
    limitedProducts: asArray(limited)
      .map((item) => item?.product)
      .filter((item) => item?._id)
      .map(normalizeProduct),
    categories: asArray(categories),
    images,
    springCollections: asArray(springCollections),
    journals: asArray(journals),
    partners: asArray(partners),
  };
};
