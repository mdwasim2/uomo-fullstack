"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { categoryPath, findCategory } from "@/lib/product";
import { useCategoryTree } from "@/lib/settingsContext";
import { filtersFromQuery, filtersToQuery, sameText } from "@/lib/shopFilters";

/**
 * The shop's filters live in the address, so a filtered shop can be linked to,
 * bookmarked and reached with the back button.
 *
 * `category` is set on a category's own page. It filters like any other, but
 * its address already names it, and choosing another one leaves the page.
 */
const useShopFilters = (category) => {
  const query = useSearchParams();
  const router = useRouter();
  const categories = useCategoryTree();
  const own = category?.title;
  const filters = useMemo(() => {
    const found = filtersFromQuery(query);
    return own ? { ...found, category: [own] } : found;
  }, [query, own]);

  const change = (patch) => {
    const next = { ...filters, ...patch };
    const isOwn = next.category.length === 1 && next.category[0] === own;
    if (own && !isOwn) {
      const other =
        next.category.length === 1 &&
        findCategory(categories, next.category[0]);
      const rest = filtersToQuery(other ? { ...next, category: [] } : next);
      const path = other ? categoryPath(other) : "/shop";
      router.push(rest ? `${path}?${rest}` : path);
      return;
    }
    const search = filtersToQuery(own ? { ...next, category: [] } : next);
    // Next reads this back into useSearchParams without loading the page again
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${search ? `?${search}` : ""}`,
    );
  };

  return {
    filters,
    // What the shopper chose, without the category the page is about
    chosen: own ? { ...filters, category: [] } : filters,
    change,
    toggle: (key, value) =>
      change({
        [key]: filters[key].some((item) => sameText(item, value))
          ? filters[key].filter((item) => !sameText(item, value))
          : [...filters[key], value],
      }),
    clear: () =>
      change({
        ...filtersFromQuery(new URLSearchParams()),
        category: own ? [own] : [],
      }),
  };
};

export default useShopFilters;
