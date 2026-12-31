import { salePercent } from "./product";

const LISTS = ["category", "subcategory", "brand", "color", "size"];

export const SORT_OPTIONS = [
  ["", "Newest first"],
  ["rating", "Best rated"],
  ["price-low", "Price: low to high"],
  ["price-high", "Price: high to low"],
];

export const sameText = (a, b) =>
  String(a || "").toLowerCase() === String(b || "").toLowerCase();

export const filtersFromQuery = (query) => ({
  ...Object.fromEntries(
    LISTS.map((key) => [key, query.getAll(key).filter(Boolean)]),
  ),
  search: query.get("search") || "",
  maxPrice: Math.max(0, Number(query.get("maxPrice")) || 0),
  sale: query.get("sale") === "true",
  sort: query.get("sort") || "",
});

export const filtersToQuery = (filters) => {
  const query = new URLSearchParams();
  LISTS.forEach((key) => filters[key].forEach((v) => query.append(key, v)));
  ["search", "maxPrice", "sale", "sort"].forEach((key) => {
    if (filters[key]) query.set(key, String(filters[key]));
  });
  return query.toString();
};

export const countFilters = (filters) =>
  LISTS.reduce((sum, key) => sum + filters[key].length, 0) +
  [filters.search, filters.maxPrice, filters.sale].filter(Boolean).length;

const has = (selected, value) =>
  !selected.length || selected.some((item) => sameText(item, value));

const matches = (product, filters, words) => {
  const text = [
    product.title,
    product.category,
    product.subcategory,
    product.brand,
    ...product.tags,
  ]
    .join(" ")
    .toLowerCase();

  return (
    words.every((word) => text.includes(word)) &&
    has(filters.category, product.category) &&
    has(filters.subcategory, product.subcategory) &&
    has(filters.brand, product.brand) &&
    (!filters.maxPrice || product.price <= filters.maxPrice) &&
    (!filters.sale || salePercent(product) > 0) &&
    // Color and size have to exist together on one option
    ((!filters.color.length && !filters.size.length) ||
      product.variants.some(
        (variant) =>
          has(filters.color, variant.color) && has(filters.size, variant.size),
      ))
  );
};

const sorters = {
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  "price-low": (a, b) => a.price - b.price,
  "price-high": (a, b) => b.price - a.price,
};

export const filterProducts = (products, filters) => {
  const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products.filter((item) => matches(item, filters, words));
  // The API sends the newest first, which is the default order
  return sorters[filters.sort] ? found.sort(sorters[filters.sort]) : found;
};
