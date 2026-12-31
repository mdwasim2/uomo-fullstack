/**
 * One shape for products everywhere, whether they come from server fetches or
 * from React Query.
 */
const label = (value) =>
  String(
    value && typeof value === "object"
      ? value.name || value.title
      : value || "",
  ).trim();

/** Drops what no page reads: lists hold hundreds of these. */
const toVariant = ({
  product: _product,
  isActive: _isActive,
  createdAt: _createdAt,
  updatedAt: _updatedAt,
  __v,
  ...variant
}) => variant;

export const normalizeProduct = (product) => {
  const images = (
    Array.isArray(product?.images) ? product.images : [product?.image]
  ).filter(Boolean);

  return {
    ...product,
    id: product?._id || product?.id,
    title: product?.name || product?.title || "",
    category: label(product?.category),
    subcategory: label(product?.subcategory),
    images,
    thumbnail: images[0] || "",
    price: Number(product?.price || 0),
    compareAtPrice: Number(product?.compareAtPrice || 0),
    rating: Number(product?.rating || 0),
    reviewCount: Number(product?.reviewCount || 0),
    tags: Array.isArray(product?.tags) ? product.tags : [],
    variants: (Array.isArray(product?.variants) ? product.variants : [])
      .filter((item) => item?._id && item.isActive !== false)
      .map(toVariant),
  };
};

export const productPath = (product) =>
  `/shop-single/${product?.slug || product?.id || product?._id || ""}`;

export const shopPath = (filters = {}) => {
  const query = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value),
  ).toString();
  return query ? `/shop?${query}` : "/shop";
};

/** A category's own page, optionally with filters: { subcategory: "Boots" }. */
export const categoryPath = (category, filters = {}) => {
  if (!category?.slug)
    return shopPath({ category: category?.title, ...filters });
  const [, query] = shopPath(filters).split("?");
  return `/category/${category.slug}${query ? `?${query}` : ""}`;
};

/** Products carry the name of their category, not the category itself. */
export const findCategory = (categories, title) =>
  categories.find(
    (item) => item.title.toLowerCase() === String(title || "").toLowerCase(),
  );

/** An option without its own price costs the same as the product. */
export const priceOf = (product, variant) =>
  Number(variant?.price) > 0 ? Number(variant.price) : product.price;

export const salePercent = (product, variant) => {
  const price = priceOf(product, variant);
  return product.compareAtPrice > price && price > 0
    ? Math.round((1 - price / product.compareAtPrice) * 100)
    : 0;
};

/** How many can be bought, or Infinity when stock is not tracked. */
export const stockOf = (product, variant) =>
  product.trackInventory === false
    ? Infinity
    : Number((variant || product).stock || 0);

export const isSoldOut = (product) =>
  product.variants?.length
    ? product.variants.every((variant) => stockOf(product, variant) < 1)
    : stockOf(product) < 1;

export const toCartItem = (product, variant, quantity = 1) => {
  const productId = String(product.id || product._id);
  const stock = stockOf(product, variant);
  return {
    id: variant ? `${productId}-${variant._id}` : productId,
    productId,
    variantId: variant?._id || "",
    slug: product.slug || "",
    title: product.title,
    price: priceOf(product, variant),
    thumbnail: variant?.images?.[0] || product.thumbnail,
    category: product.category,
    color: variant?.color || "",
    size: variant?.size || "",
    quantity,
    // null means there is no limit
    stock: Number.isFinite(stock) ? stock : null,
  };
};

const COLORS = {
  black: "#1a1a1a",
  white: "#ffffff",
  "off white": "#f6f1e7",
  cream: "#f3ead7",
  beige: "#dcc9a9",
  camel: "#b98b5a",
  red: "#c8202f",
  burgundy: "#6d1a2b",
  maroon: "#6b1d1d",
  blue: "#2f5fb3",
  "light blue": "#9dbfe0",
  navy: "#1f2f55",
  green: "#3d7a4a",
  olive: "#6b6b3a",
  yellow: "#e8b52f",
  mustard: "#c99427",
  orange: "#dd7230",
  pink: "#e39bb1",
  purple: "#6f4b93",
  brown: "#74523a",
  grey: "#9a9a9a",
  gray: "#9a9a9a",
  charcoal: "#3b3d40",
  silver: "#c4c6c9",
  gold: "#c5a253",
};

/** Falls back to the name itself, since most color names are valid CSS. */
export const colorValue = (name) => {
  const key = String(name || "")
    .trim()
    .toLowerCase();
  return COLORS[key] || key.replace(/\s+/g, "");
};

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL"];

export const sortSizes = (sizes) =>
  [...sizes].sort((a, b) => {
    const left = SIZE_ORDER.indexOf(a.toUpperCase());
    const right = SIZE_ORDER.indexOf(b.toUpperCase());
    if (left >= 0 && right >= 0) return left - right;
    if (left >= 0) return -1;
    if (right >= 0) return 1;
    return a.localeCompare(b, undefined, { numeric: true });
  });
