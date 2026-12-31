"use client";

import { useState } from "react";
import { sortSizes, stockOf } from "@/lib/product";

const unique = (values) => [...new Set(values.filter(Boolean))];

/** Color and size choice for a product, kept to combinations that exist. */
const useVariantSelection = (product) => {
  const { variants } = product;
  const [chosen, setChosen] = useState(null);

  const inStock = (variant) => stockOf(product, variant) > 0;
  const variant =
    variants.find((item) => item._id === chosen) ||
    variants.find(inStock) ||
    variants[0] ||
    null;

  const colors = unique(variants.map((item) => item.color));
  const sizes = sortSizes(unique(variants.map((item) => item.size)));
  const find = (color, size) =>
    variants.find(
      (item) => (item.color || "") === color && (item.size || "") === size,
    );

  return {
    variant,
    colors,
    sizes,
    /** In stock, sold out, or not made in the selected color. */
    sizeState: (size) => {
      const match = find(variant?.color || "", size);
      if (!match) return "missing";
      return inStock(match) ? "available" : "soldOut";
    },
    selectColor: (color) => {
      const options = variants.filter((item) => item.color === color);
      const next =
        options.find((item) => item.size === variant?.size && inStock(item)) ||
        options.find(inStock) ||
        options[0];
      setChosen(next?._id);
    },
    selectSize: (size) => {
      const next =
        find(variant?.color || "", size) ||
        variants.find((item) => item.size === size && inStock(item)) ||
        variants.find((item) => item.size === size);
      setChosen(next?._id);
    },
  };
};

export default useVariantSelection;
