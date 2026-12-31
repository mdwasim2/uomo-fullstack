"use client";

import { useMemo, useState } from "react";
import { formatBDT } from "@/lib/money";
import { colorValue, salePercent, sortSizes } from "@/lib/product";
import { countFilters, sameText } from "@/lib/shopFilters";

// Case-insensitive, since categories exist both as "MEN" and "Men"
const unique = (values) => [
  ...new Map(
    values.filter(Boolean).map((value) => [value.toLowerCase(), value]),
  ).values(),
];

const headingClass = "pb-3 texts_16_medium text-head";

const Group = ({ title, options, selected, onToggle, isColor }) =>
  options.length > 0 && (
    <fieldset>
      <legend className={headingClass}>{title}</legend>
      {options.map((option) => (
        <label
          key={option}
          className="flex cursor-pointer items-center gap-3 py-1.5 texts_14_regular text-head"
        >
          <input
            type="checkbox"
            className="h-4 w-4 shrink-0 accent-head"
            checked={selected.some((item) => sameText(item, option))}
            onChange={() => onToggle(option)}
          />
          {isColor && (
            <span
              aria-hidden="true"
              className="h-4 w-4 rounded-full border border-black/20"
              style={{ backgroundColor: colorValue(option) }}
            />
          )}
          {option}
        </label>
      ))}
    </fieldset>
  );

const PriceRange = ({ highest, value, onChange }) => {
  // The address changes when the handle is let go, not on every step
  const [draft, setDraft] = useState(null);
  const shown = draft ?? (value ? Math.min(value, highest) : highest);
  const commit = () => {
    if (draft === null) return;
    onChange(draft >= highest ? 0 : Math.max(draft, 1));
    setDraft(null);
  };

  return (
    <label className="block">
      <span className={`block ${headingClass}`}>
        Price up to <span className="tabular-nums">{formatBDT(shown)}</span>
      </span>
      <input
        type="range"
        min="0"
        max={highest}
        step="50"
        value={shown}
        onChange={(event) => setDraft(Number(event.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        className="w-full accent-head"
      />
    </label>
  );
};

const ShopFacets = ({ products, shop, className = "space-y-8" }) => {
  const { filters, chosen, change, toggle, clear } = shop;

  const options = useMemo(() => {
    const variants = products.flatMap((item) => item.variants);
    // Subcategories of the chosen categories only
    const inCategory = products.filter(
      (item) =>
        !filters.category.length ||
        filters.category.some((title) => sameText(title, item.category)),
    );
    const highest = Math.max(0, ...products.map((item) => item.price));
    return {
      category: unique(products.map((item) => item.category)),
      subcategory: unique(inCategory.map((item) => item.subcategory)).sort(),
      size: sortSizes(unique(variants.map((item) => item.size))),
      color: unique(variants.map((item) => item.color)).sort(),
      brand: unique(products.map((item) => item.brand)).sort(),
      highest: Math.ceil(highest / 50) * 50,
      hasSale: products.some((item) => salePercent(item) > 0),
    };
  }, [products, filters.category]);

  return (
    <div className={className}>
      {[
        ["category", "Category"],
        ["subcategory", "Type"],
        ["size", "Size"],
        ["color", "Color"],
        ["brand", "Brand"],
      ].map(([key, title]) => (
        <Group
          key={key}
          title={title}
          options={options[key]}
          selected={filters[key]}
          onToggle={(value) => toggle(key, value)}
          isColor={key === "color"}
        />
      ))}
      <div className="space-y-6">
        {options.highest > 0 && (
          <PriceRange
            highest={options.highest}
            value={filters.maxPrice}
            onChange={(maxPrice) => change({ maxPrice })}
          />
        )}
        {(options.hasSale || filters.sale) && (
          <label className="flex cursor-pointer items-center gap-3 texts_14_regular text-head">
            <input
              type="checkbox"
              className="h-4 w-4 accent-head"
              checked={filters.sale}
              onChange={() => change({ sale: !filters.sale })}
            />
            On sale
          </label>
        )}
        {countFilters(chosen) > 0 && (
          <button
            type="button"
            onClick={clear}
            className="texts_14_medium text-head underline underline-offset-4 hover:text-red"
          >
            Clear all filters
          </button>
        )}
      </div>
    </div>
  );
};

export default ShopFacets;
