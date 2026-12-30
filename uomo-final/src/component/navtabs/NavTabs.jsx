"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAllCategories from "@/coustomHook/useAllCategories";
import useAllProduct from "@/coustomHook/useAllProduct";
import allIcons from "@/helper/iconProvider";
import allImages from "@/helper/imagesProvider";
import { navTabsData } from "@/helper/projectArrayObj";
import useBrandItems from "@/store/Brand";
import useCategory from "@/store/category";
import useColorFilter from "@/store/colorFilter";
import useSizeFilter from "@/store/sizeFilter";
import useSubcategoryFilter from "@/store/subcategoryFilter";
import Images from "../common/Images";

const SkeletonLine = ({ className = "" }) => (
  <span
    className={`block animate-pulse rounded bg-gray-200/80 ${className}`}
    aria-hidden="true"
  />
);

const FiltersSkeleton = () => (
  <div className="grid grid-cols-2 gap-x-22.5 gap-y-10">
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index}>
        <SkeletonLine className="mb-4 h-3 w-24" />
        <div className="space-y-4">
          <SkeletonLine className="h-6 w-[70%]" />
          <SkeletonLine className="h-6 w-[85%]" />
          <SkeletonLine className="h-6 w-[60%]" />
        </div>
      </div>
    ))}
    <div className="col-span-2">
      <SkeletonLine className="mb-4 h-3 w-20" />
      <div className="flex flex-wrap gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center gap-2">
            <SkeletonLine className="h-5 w-5 rounded-full" />
            <SkeletonLine className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  </div>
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

const uniqueValues = (items) =>
  items.filter(
    (value, index, array) => value && array.indexOf(value) === index,
  );

const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

const FilterList = ({ items, isActive, onToggle, compact = false }) => {
  if (!items.length) {
    return (
      <p className="texts_14_regular text-second mt-2">No filter data found</p>
    );
  }

  return (
    <ul className={`flex flex-col ${compact ? "gap-y-3" : "gap-y-4"}`}>
      {items.map((item) => (
        <li key={item} className="relative">
          <button
            type="button"
            onClick={() => onToggle(item)}
            className={`text-left relative cursor-pointer transition-opacity ${
              compact ? "texts_14_regular" : "text-xl/[42px] font-medium"
            } ${isActive(item) ? "text-head" : "text-second hover:text-head"}`}
          >
            {item}
            {isActive(item) && (
              <span className="absolute left-0 -bottom-1 h-0.5 w-[60%] bg-head" />
            )}
          </button>
        </li>
      ))}
    </ul>
  );
};

const NavTabs = ({ unMount, mobile = false }) => {
  const { close } = allIcons;
  const { navtabImg } = allImages;
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const navtabRef = useRef(null);
  const { data: allCategoryData, isLoading: isCategoriesLoading } =
    useAllCategories();
  const { data: allProductData, isLoading: isProductsLoading } =
    useAllProduct();
  const selectedCategories = useCategory((state) => state.categories);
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
  const brandValue = useBrandItems((state) => state.brandValue);
  const setBrandValue = useBrandItems((state) => state.setBrandValue);
  const selectedColors = useColorFilter((state) => state.selectedColors);
  const toggleColor = useColorFilter((state) => state.toggleColor);
  const clearColors = useColorFilter((state) => state.clearColors);
  const selectedSizes = useSizeFilter((state) => state.selectedSizes);
  const toggleSize = useSizeFilter((state) => state.toggleSize);
  const clearSizes = useSizeFilter((state) => state.clearSizes);

  const currentData = navTabsData[activeTab];
  const isFiltersLoading = isCategoriesLoading || isProductsLoading;

  const filterCategories = useMemo(() => {
    if (Array.isArray(allCategoryData) && allCategoryData.length > 0) {
      return uniqueValues(allCategoryData.map((item) => getLabel(item?.title)));
    }

    if (!Array.isArray(allProductData)) {
      return uniqueValues(
        currentData?.categories?.map((item) => getLabel(item?.name)) || [],
      );
    }

    return uniqueValues(allProductData.map((item) => getLabel(item?.category)));
  }, [allCategoryData, allProductData, currentData]);

  const filterSubcategories = useMemo(() => {
    if (!Array.isArray(allProductData)) {
      return uniqueValues(
        currentData?.subLinks?.map((item) => getLabel(item?.name)) || [],
      );
    }

    return uniqueValues(
      allProductData.map((item) => getLabel(item?.subcategory)),
    );
  }, [allProductData, currentData]);

  const brandOptions = useMemo(() => {
    if (!Array.isArray(allProductData)) {
      return [];
    }

    return uniqueValues(
      allProductData.map((item) => getLabel(item?.brand)),
    ).sort((left, right) => left.localeCompare(right));
  }, [allProductData]);

  const colorOptions = useMemo(() => {
    if (!Array.isArray(allProductData)) {
      return [];
    }

    const colorSet = new Set();

    allProductData.forEach((product) => {
      (product?.variants || []).forEach((variant) => {
        const color = getLabel(variant?.color).toLowerCase();
        if (color) {
          colorSet.add(color);
        }
      });
    });

    return [...colorSet].sort((left, right) => left.localeCompare(right));
  }, [allProductData]);

  const sizeOptions = useMemo(() => {
    if (!Array.isArray(allProductData)) {
      return [];
    }

    const sizeSet = new Set();

    allProductData.forEach((product) => {
      (product?.variants || []).forEach((variant) => {
        const size = getLabel(variant?.size).toUpperCase();
        if (size) {
          sizeSet.add(size);
        }
      });
    });

    return [...sizeSet].sort((left, right) => {
      const leftIndex = sizeOrder.indexOf(left);
      const rightIndex = sizeOrder.indexOf(right);

      if (leftIndex === -1 && rightIndex === -1) {
        return left.localeCompare(right);
      }

      if (leftIndex === -1) {
        return 1;
      }

      if (rightIndex === -1) {
        return -1;
      }

      return leftIndex - rightIndex;
    });
  }, [allProductData]);

  const handleToggleBrand = (brand) => {
    setBrandValue(
      brandValue.includes(brand)
        ? brandValue.filter((item) => item !== brand)
        : [...brandValue, brand],
    );
  };

  const resetFilters = () => {
    clearCategories();
    clearSubcategories();
    setBrandValue([]);
    clearColors();
    clearSizes();
  };

  const handleApplyFilters = () => {
    navigate("/shop");
    unMount(null);
  };

  const filterSections = [
    {
      title: "Category",
      items: filterCategories,
      isActive: (item) => selectedCategories.includes(item),
      onToggle: toggleCategory,
    },
    {
      title: "Subcategory",
      items: filterSubcategories,
      isActive: (item) => selectedSubcategories.includes(item),
      onToggle: toggleSubcategory,
      compact: true,
    },
    {
      title: "Brand",
      items: brandOptions,
      isActive: (item) => brandValue.includes(item),
      onToggle: handleToggleBrand,
      compact: true,
    },
    {
      title: "Size",
      items: sizeOptions,
      isActive: (item) => selectedSizes.includes(item),
      onToggle: toggleSize,
      compact: true,
    },
  ].filter((section) => section.items.length > 0);

  useEffect(() => {
    const handleDocumentClick = (event) => {
      if (navtabRef.current && !navtabRef.current.contains(event.target)) {
        unMount(null);
      }
    };

    document.addEventListener("mousedown", handleDocumentClick);
    return () => {
      document.removeEventListener("mousedown", handleDocumentClick);
    };
  }, [unMount]);

  return (
    <div
      className={`fixed inset-0 ${mobile ? "z-1002 bg-white" : "z-999 flex"}`}
    >
      {!mobile && (
        <div className="w-[50%]">
          <Images
            imgSrc={navtabImg}
            imgAlt="nav tab"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div
        ref={navtabRef}
        className={`${mobile ? "w-full" : "w-[50%]"} bg-white flex flex-col relative h-full`}
      >
        {mobile ? (
          <div className="flex items-center justify-between px-5 py-4 border-b border-footer">
            <h2 className="texts_16_medium uppercase tracking-[0.18em] text-head">
              Shop Filters
            </h2>
            <button
              type="button"
              className="text-2xl cursor-pointer text-head"
              onClick={() => unMount(null)}
            >
              {close}
            </button>
          </div>
        ) : (
          <div className="absolute top-6 right-8 z-10">
            <span
              className="text-2xl cursor-pointer text-head"
              onClick={() => unMount(null)}
            >
              {close}
            </span>
          </div>
        )}

        <div
          className={`flex ${
            mobile
              ? "gap-2 overflow-x-auto px-5 pt-5 pb-6 scrollbar-hide"
              : "gap-x-6.5 px-14 pt-6 mb-10"
          }`}
        >
          {navTabsData.map((item, index) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(index)}
              className={`texts_14_medium tracking-wider px-5 py-2 transition-all duration-200 rounded-lg whitespace-nowrap ${
                activeTab === index
                  ? "bg-head text-white"
                  : "text-head hover:bg-secondbg"
              }`}
            >
              {item.tab}
            </button>
          ))}
        </div>

        <div
          className={`flex-1 overflow-y-auto ${mobile ? "px-5 pb-6" : "px-14 pb-10"}`}
        >
          {isFiltersLoading ? (
            <FiltersSkeleton />
          ) : (
            <div
              className={`grid ${mobile ? "grid-cols-1 gap-y-8" : "grid-cols-2 gap-x-22.5 gap-y-10"}`}
            >
              {filterSections.map((section) => (
                <div key={section.title}>
                  <h3 className="texts_14_medium uppercase tracking-[0.18em] text-second mb-4">
                    {section.title}
                  </h3>
                  <FilterList
                    items={section.items}
                    isActive={section.isActive}
                    onToggle={section.onToggle}
                    compact={section.compact}
                  />
                </div>
              ))}

              {colorOptions.length > 0 && (
                <div className={mobile ? "" : "col-span-2"}>
                  <h3 className="texts_14_medium uppercase tracking-[0.18em] text-second mb-4">
                    Color
                  </h3>
                  <div className="flex flex-wrap gap-4">
                    {colorOptions.map((color) => {
                      const active = selectedColors.includes(color);

                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => toggleColor(color)}
                          className={`flex items-center gap-2 cursor-pointer transition-opacity ${
                            active
                              ? "opacity-100"
                              : "opacity-60 hover:opacity-100"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full border ${
                              active
                                ? "ring-2 ring-head ring-offset-2"
                                : "border-gray-200"
                            }`}
                            style={{ backgroundColor: color }}
                          />
                          <span className="texts_14_regular capitalize text-head">
                            {color}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div
            className={`mt-10 flex ${mobile ? "flex-col" : "items-center"} gap-3`}
          >
            <button
              type="button"
              onClick={handleApplyFilters}
              className={`bg-head px-6 py-3 texts_14_medium uppercase tracking-[0.12em] text-white cursor-pointer ${mobile ? "w-full" : ""}`}
            >
              View Shop
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className={`border border-head px-6 py-3 texts_14_medium uppercase tracking-[0.12em] text-head cursor-pointer ${mobile ? "w-full" : ""}`}
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NavTabs;
