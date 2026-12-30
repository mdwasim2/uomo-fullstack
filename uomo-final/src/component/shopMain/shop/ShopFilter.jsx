"use client";

import useAllProduct from "@/coustomHook/useAllProduct";
import useAllCategories from "@/coustomHook/useAllCategories";
import allIcons from "@/helper/iconProvider";
import useBrandItems from "@/store/Brand";
import useCategory from "@/store/category";
import useColorFilter from "@/store/colorFilter";
import usePriceValue from "@/store/PriceRanger";
import useSearchingItems from "@/store/searchingItems";
import useSizeFilter from "@/store/sizeFilter";
import useSubcategoryFilter from "@/store/subcategoryFilter";
import React, { useEffect, useState } from "react";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";

const XIcon = () => (
  <svg
    width="10"
    height="10"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const getLabel = (value) => {
  if (typeof value === "string") {
    return value.trim();
  }

  if (value && typeof value === "object") {
    return String(value.name || value.title || value.label || "").trim();
  }

  return "";
};

const ShopFilter = ({ onClose }) => {
  // zustand stores
  const setMaxValue = usePriceValue((state) => state.setMaxValue);
  const maxValue = usePriceValue((state) => state.maxValue);

  const setBrandValue = useBrandItems((state) => state.setBrandValue);
  const brandValue = useBrandItems((state) => state.brandValue);

  const setSearchingValue = useSearchingItems(
    (state) => state.setSearchingValue,
  );
  const categories = useCategory((state) => state.categories);
  const toggleCategory = useCategory((state) => state.toggleCategory);
  const clearCategories = useCategory((state) => state.clearCategories);
  const selectedSubcategories = useSubcategoryFilter(
    (state) => state.selectedSubcategories,
  );
  const toggleSubcategory = useSubcategoryFilter(
    (state) => state.toggleSubcategory,
  );
  const clearSubcategories = useSubcategoryFilter(
    (state) => state.clearSubcategories,
  );

  const selectedColors = useColorFilter((state) => state.selectedColors);
  const toggleColor = useColorFilter((state) => state.toggleColor);
  const clearColors = useColorFilter((state) => state.clearColors);

  const selectedSizes = useSizeFilter((state) => state.selectedSizes);
  const toggleSize = useSizeFilter((state) => state.toggleSize);
  const clearSizes = useSizeFilter((state) => state.clearSizes);

  const { data: allProductData } = useAllProduct();
  const { data: allCategoryData } = useAllCategories();

  const uniqueCategories = React.useMemo(() => {
    if (Array.isArray(allCategoryData) && allCategoryData.length > 0) {
      return allCategoryData
        .map((item) => getLabel(item?.title))
        .filter(Boolean)
        .filter((value, index, array) => array.indexOf(value) === index);
    }

    if (!allProductData) return [];
    return [
      ...new Set(allProductData.map((item) => getLabel(item?.category))),
    ].filter(Boolean);
  }, [allCategoryData, allProductData]);

  const uniqueSubcategories = React.useMemo(() => {
    if (!allProductData) return [];

    return [
      ...new Set(allProductData.map((item) => getLabel(item?.subcategory))),
    ].filter(Boolean);
  }, [allProductData]);

  const { close } = allIcons;

  const [open, setOpen] = useState({
    categories: true,
    subcategories: true,
    colors: true,
    sizes: true,
    brands: true,
    price: true,
  });

  const [priceMax, setPriceMax] = useState(maxValue > 0 ? maxValue : 1000000);
  const [brandSearch, setBrandSearch] = useState("");

  useEffect(() => {
    setMaxValue(priceMax);
  }, [priceMax]);

  const toggle = (section) =>
    setOpen((prev) => ({ ...prev, [section]: !prev[section] }));

  // Dynamic colors extracted from product variants
  const uniqueColors = React.useMemo(() => {
    if (!allProductData) return [];
    const colorSet = new Set();
    allProductData.forEach((product) => {
      (product.variants || []).forEach((v) => {
        if (v?.color) colorSet.add(v.color.toLowerCase().trim());
      });
    });
    return [...colorSet].sort();
  }, [allProductData]);

  // Dynamic sizes extracted from product variants
  const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  const uniqueSizes = React.useMemo(() => {
    if (!allProductData) return [];
    const sizeSet = new Set();
    allProductData.forEach((product) => {
      (product.variants || []).forEach((v) => {
        if (v?.size) sizeSet.add(v.size.trim().toUpperCase());
      });
    });
    return [...sizeSet].sort((a, b) => {
      const ai = sizeOrder.indexOf(a);
      const bi = sizeOrder.indexOf(b);
      if (ai === -1 && bi === -1) return a.localeCompare(b);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  }, [allProductData]);

  const productBrandRefine = (productData) => {
    if (!productData) return {};

    return productData.reduce((acc, product) => {
      let brand = product?.brand || "Unknown Brand";

      if (acc[brand]) {
        acc[brand] = acc[brand] + 1;
      } else {
        acc[brand] = 1;
      }

      return acc;
    }, {});
  };

  const filteredBrand = productBrandRefine(allProductData);

  const filteredBrandEntries = Object.entries(filteredBrand).filter(([name]) =>
    name.toLowerCase().includes(brandSearch.toLowerCase()),
  );

  const resetFilters = () => {
    clearCategories();
    clearSubcategories();
    setBrandValue([]);
    setMaxValue(1000000);
    setSearchingValue("");
    setPriceMax(1000000);
    clearColors();
    clearSizes();
  };

  // build active filter tags
  const activeFilters = [
    ...categories.map((c) => ({
      id: "cat-" + c,
      label: c,
      onRemove: () => toggleCategory(c),
    })),
    ...selectedSubcategories.map((s) => ({
      id: "subcat-" + s,
      label: s,
      onRemove: () => toggleSubcategory(s),
    })),
    ...brandValue.map((b) => ({
      id: "brand-" + b,
      label: b,
      onRemove: () => setBrandValue(brandValue.filter((x) => x !== b)),
    })),
    ...selectedColors.map((c) => ({
      id: "color-" + c,
      label: c.charAt(0).toUpperCase() + c.slice(1),
      onRemove: () => toggleColor(c),
    })),
    ...selectedSizes.map((s) => ({
      id: "size-" + s,
      label: s,
      onRemove: () => toggleSize(s),
    })),
    ...(priceMax < 1000000
      ? [
          {
            id: "price",
            label: `Max ৳${priceMax.toLocaleString()}`,
            onRemove: () => {
              setPriceMax(1000000);
              setMaxValue(1000000);
            },
          },
        ]
      : []),
  ];

  return (
    <div className="lg:w-105 w-full bg-white h-full shadow-lg flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center bg-footer pt-8.25 pb-6.5 pl-10 pr-10 shrink-0">
        <h3 className="texts_16_medium text-head uppercase">Filter By</h3>
        <button onClick={onClose} className="text-head text-2xl cursor-pointer">
          {close}
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        {/* Active Filters */}
        {activeFilters.length > 0 && (
          <div className="pl-10 pr-10 pt-5 pb-2 flex flex-wrap gap-[10px]">
            {activeFilters.map((f) => (
              <button
                key={f.id}
                onClick={f.onRemove}
                className="flex items-center gap-1.5 bg-head text-white texts_12_regular px-2.5 py-1 rounded-full hover:bg-red-500 transition-colors cursor-pointer"
              >
                {f.label} <XIcon />
              </button>
            ))}
            <button
              onClick={resetFilters}
              className="texts_12_regular text-second underline underline-offset-2 hover:text-red-500 transition-colors px-1 cursor-pointer"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Product Categories */}
        <div className="pl-10 pt-9.5 pr-10 pb-4">
          <button
            onClick={() => toggle("categories")}
            className="flex justify-between w-full texts_18_medium text-head uppercase"
          >
            Product Categories
            <span>
              {open.categories ? <IoIosArrowUp /> : <IoIosArrowDown />}
            </span>
          </button>
          {open.categories && (
            <div className="flex flex-col gap-y-2.5 mt-3.5">
              {uniqueCategories?.map((cat) => {
                const active = categories.includes(cat);
                return (
                  <label
                    key={cat}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleCategory(cat)}
                      className="w-3.5 h-3.5 cursor-pointer accent-head"
                    />
                    <span
                      className={`capitalize texts_14_medium ${
                        active ? "text-second-red" : "text-head"
                      }`}
                    >
                      {cat}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="mx-10 h-px bg-footer" />

        <div className="pl-10 pt-9.5 pr-10 pb-4">
          <button
            onClick={() => toggle("subcategories")}
            className="flex justify-between w-full texts_18_medium text-head uppercase"
          >
            Subcategories
            <span>
              {open.subcategories ? <IoIosArrowUp /> : <IoIosArrowDown />}
            </span>
          </button>
          {open.subcategories && (
            <div className="flex flex-col gap-y-2.5 mt-3.5">
              {uniqueSubcategories.map((subcategory) => {
                const active = selectedSubcategories.includes(subcategory);

                return (
                  <label
                    key={subcategory}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleSubcategory(subcategory)}
                      className="w-3.5 h-3.5 cursor-pointer accent-head"
                    />
                    <span
                      className={`capitalize texts_14_medium ${
                        active ? "text-second-red" : "text-head"
                      }`}
                    >
                      {subcategory}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="mx-10 h-px bg-footer" />

        {/* Color */}
        <div className="pl-10 pt-9.5 pr-10 pb-4">
          <button
            onClick={() => toggle("colors")}
            className="flex justify-between w-full texts_18_medium text-head uppercase"
          >
            Color
            <span>{open.colors ? <IoIosArrowUp /> : <IoIosArrowDown />}</span>
          </button>
          {open.colors &&
            (uniqueColors.length > 0 ? (
              <div className="flex flex-wrap gap-[25px] mt-[23px]">
                {uniqueColors.map((color) => (
                  <button
                    key={color}
                    title={color.charAt(0).toUpperCase() + color.slice(1)}
                    onClick={() => toggleColor(color)}
                    style={{ backgroundColor: color }}
                    className={`w-5 h-5 rounded-full cursor-pointer transition-all border border-gray-200 ${
                      selectedColors.includes(color)
                        ? "ring-2 ring-head ring-offset-2 scale-110"
                        : "hover:scale-110"
                    }`}
                  />
                ))}
              </div>
            ) : (
              <p className="texts_13_regular text-second mt-3">
                No color data available
              </p>
            ))}
        </div>

        <div className="mx-10 h-px bg-footer" />

        {/* Sizes */}
        <div className="pl-10 pt-9.5 pr-10 pb-4">
          <button
            onClick={() => toggle("sizes")}
            className="flex justify-between w-full texts_18_medium text-head uppercase"
          >
            Sizes
            <span>{open.sizes ? <IoIosArrowUp /> : <IoIosArrowDown />}</span>
          </button>
          {open.sizes &&
            (uniqueSizes.length > 0 ? (
              <div className="flex flex-wrap gap-4 mt-[23px]">
                {uniqueSizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => toggleSize(size)}
                    className={`border px-[21px] py-1 texts_14_regular cursor-pointer transition-colors ${
                      selectedSizes.includes(size)
                        ? "bg-head text-white border-head"
                        : "text-head border-footer hover:bg-head hover:text-white"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            ) : (
              <p className="texts_13_regular text-second mt-3">
                No size data available
              </p>
            ))}
        </div>

        <div className="mx-10 h-px bg-footer" />

        {/* Brands */}
        <div className="pl-10 pt-9.5 pr-10 pb-4">
          <button
            onClick={() => toggle("brands")}
            className="flex justify-between w-full texts_18_medium text-head uppercase"
          >
            Brands
            <span>{open.brands ? <IoIosArrowUp /> : <IoIosArrowDown />}</span>
          </button>
          {open.brands && (
            <div className="mt-[23px]">
              {/* Search */}
              <div className="relative mb-3">
                <input
                  type="text"
                  placeholder="Search"
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  className="border-2 border-footer w-full px-3 py-2.5 texts_14_medium text-head pr-10"
                />
                <span className="absolute cursor-pointer right-3 top-1/2 -translate-y-1/2 text-second">
                  <IoSearchOutline size={18} />
                </span>
              </div>

              <div className="flex flex-col">
                {filteredBrandEntries.map(([name, count]) => (
                  <label
                    key={name}
                    className="flex justify-between items-center py-2.5 cursor-pointer"
                  >
                    <span className="flex items-center gap-2 texts_14_medium text-head">
                      <input
                        type="checkbox"
                        checked={brandValue.includes(name)}
                        onChange={() => {
                          const next = brandValue.includes(name)
                            ? brandValue.filter((b) => b !== name)
                            : [...brandValue, name];
                          setBrandValue(next);
                          clearCategories();
                          setMaxValue(1000000);
                          setSearchingValue("");
                        }}
                        className="w-3.5 h-3.5 cursor-pointer accent-head"
                      />
                      {name}
                    </span>
                    <span className="texts_14_regular text-second">
                      {count}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mx-10 h-px bg-footer" />

        {/* Price */}
        <div className="pl-10 pt-9.5 pr-10 pb-4">
          <button
            onClick={() => toggle("price")}
            className="flex justify-between w-full texts_18_medium text-head uppercase"
          >
            Price
            <span>{open.price ? <IoIosArrowUp /> : <IoIosArrowDown />}</span>
          </button>
          {open.price && (
            <div className="mt-[23px]">
              <input
                type="range"
                min="1"
                max="1000000"
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
                className="w-full accent-head cursor-pointer"
              />
              <div className="flex justify-between texts_14_medium text-head mt-2">
                <span>Min Price: ৳1</span>
                <span>Max: ৳{priceMax.toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer reset button */}
      {activeFilters.length > 0 && (
        <div className="shrink-0 px-10 py-4 border-t border-footer">
          <button
            onClick={resetFilters}
            className="w-full border border-head text-head texts_14_medium py-3 hover:bg-head hover:text-white transition-all cursor-pointer"
          >
            RESET ALL FILTERS
          </button>
        </div>
      )}
    </div>
  );
};

export default ShopFilter;
