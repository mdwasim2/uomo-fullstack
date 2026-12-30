"use client";

import { useMemo } from "react";
import useBrandItems from "@/store/Brand";
import useCategory from "@/store/category";
import useColorFilter from "@/store/colorFilter";
import usePriceValue from "@/store/PriceRanger";
import useSearchingItems from "@/store/searchingItems";
import useSizeFilter from "@/store/sizeFilter";
import useSubcategoryFilter from "@/store/subcategoryFilter";
import { formatBDT } from "@/lib/money";

// Case-insensitive unique values: categories are stored as both "MEN" and "Men"
const unique = (values) => [
  ...new Map(
    values
      .map((value) => String(value?.name || value || "").trim())
      .filter(Boolean)
      .map((value) => [value.toLowerCase(), value]),
  ).values(),
];

const Group = ({ title, options, selected, onToggle }) =>
  options.length ? (
    <fieldset className="border-b border-footer pb-5">
      <legend className="pb-3 texts_16_medium uppercase text-head">
        {title}
      </legend>
      {options.map((option) => (
        <label
          key={option}
          className="flex cursor-pointer items-center gap-3 py-1.5 texts_14_regular text-head"
        >
          <input
            type="checkbox"
            className="h-4 w-4 accent-head"
            checked={selected.some(
              (item) => item.toLowerCase() === option.toLowerCase(),
            )}
            onChange={() => onToggle(option)}
          />
          {option}
        </label>
      ))}
    </fieldset>
  ) : null;

const ShopFacets = ({ products = [], className = "space-y-6" }) => {
  const { categories, setCategories } = useCategory();
  const { selectedSubcategories, toggleSubcategory, clearSubcategories } =
    useSubcategoryFilter();
  const { selectedColors, toggleColor, clearColors } = useColorFilter();
  const { selectedSizes, toggleSize, clearSizes } = useSizeFilter();
  const { brandValue, setBrandValue } = useBrandItems();
  const { maxValue, setMaxValue } = usePriceValue();
  const { searchValues, setSearchingValue } = useSearchingItems();

  const options = useMemo(() => {
    const variants = products.flatMap((item) => item.variants || []);
    return {
      categories: unique(products.map((item) => item.category)),
      subcategories: unique(products.map((item) => item.subcategory)),
      colors: unique(variants.map((item) => item?.color)),
      sizes: unique(variants.map((item) => item?.size)),
      brands: unique(products.map((item) => item.brand)),
      highestPrice: Math.max(0, ...products.map((item) => item.price || 0)),
    };
  }, [products]);

  const toggleIn = (list, value) =>
    list.some((item) => item.toLowerCase() === value.toLowerCase())
      ? list.filter((item) => item.toLowerCase() !== value.toLowerCase())
      : [...list, value];

  const price =
    maxValue > 0 ? Math.min(maxValue, options.highestPrice) : options.highestPrice;

  const clearAll = () => {
    setCategories([]);
    clearSubcategories();
    clearColors();
    clearSizes();
    setBrandValue([]);
    setMaxValue(0);
    setSearchingValue("");
  };

  return (
    <div className={className}>
      <Group
        title="Categories"
        options={options.categories}
        selected={categories}
        onToggle={(value) => setCategories(toggleIn(categories, value))}
      />
      <Group
        title="Subcategories"
        options={options.subcategories}
        selected={selectedSubcategories}
        onToggle={toggleSubcategory}
      />
      <Group
        title="Colors"
        options={options.colors}
        selected={selectedColors}
        onToggle={toggleColor}
      />
      <Group
        title="Sizes"
        options={options.sizes}
        selected={selectedSizes}
        onToggle={toggleSize}
      />
      <Group
        title="Brands"
        options={options.brands}
        selected={brandValue}
        onToggle={(value) => setBrandValue(toggleIn(brandValue, value))}
      />
      <div>
        <label
          htmlFor="shop-price"
          className="block pb-3 texts_16_medium uppercase text-head"
        >
          Price up to {formatBDT(price)}
        </label>
        <input
          id="shop-price"
          type="range"
          min="0"
          max={options.highestPrice}
          step="50"
          value={price}
          onChange={(event) => {
            const next = Number(event.target.value);
            // The store reads 0 as "no limit"
            setMaxValue(next >= options.highestPrice ? 0 : Math.max(next, 1));
          }}
          className="w-full accent-head"
        />
        {searchValues && (
          <p className="pt-3 texts_14_regular text-second">
            Searching for “{searchValues}”
          </p>
        )}
        <button
          type="button"
          onClick={clearAll}
          className="mt-4 cursor-pointer border-b-2 border-head texts_14_medium text-head"
        >
          CLEAR FILTERS
        </button>
      </div>
    </div>
  );
};

export default ShopFacets;
