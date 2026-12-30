"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { filtersFromQuery, filtersToQuery, sameText } from "@/lib/shopFilters";

/**
 * The shop's filters live in the address, so a filtered shop can be linked to,
 * bookmarked and reached with the back button.
 */
const useShopFilters = () => {
  const query = useSearchParams();
  const filters = useMemo(() => filtersFromQuery(query), [query]);

  const change = (patch) => {
    const next = filtersToQuery({ ...filters, ...patch });
    // Next reads this back into useSearchParams without loading the page again
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${next ? `?${next}` : ""}`,
    );
  };

  return {
    filters,
    change,
    toggle: (key, value) =>
      change({
        [key]: filters[key].some((item) => sameText(item, value))
          ? filters[key].filter((item) => !sameText(item, value))
          : [...filters[key], value],
      }),
    clear: () => change(filtersFromQuery(new URLSearchParams())),
  };
};

export default useShopFilters;
