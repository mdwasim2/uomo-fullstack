"use client";

import useBrandItems from "@/store/Brand";
import useCategory from "@/store/category";
import useColorFilter from "@/store/colorFilter";
import usePriceValue from "@/store/PriceRanger";
import useSearchingItems from "@/store/searchingItems";
import useSizeFilter from "@/store/sizeFilter";
import useSubcategoryFilter from "@/store/subcategoryFilter";
import useShortItem from "@/store/short";
import { useMemo } from "react";

const normalizeCategory = (category) => {
  if (typeof category === "string") {
    return category.trim().toLowerCase();
  }

  if (category && typeof category === "object") {
    return (category.name || category.title || "").trim().toLowerCase();
  }

  return "";
};

const normalizeSubcategory = (subcategory) => {
  if (typeof subcategory === "string") {
    return subcategory.trim().toLowerCase();
  }

  if (subcategory && typeof subcategory === "object") {
    return (subcategory.name || subcategory.title || "").trim().toLowerCase();
  }

  return "";
};

const useFilteredProducts = (allProducts) => {
  // data comes from zustand storage
  const searchValues = useSearchingItems((state) => state.searchValues);
  const categories = useCategory((state) => state.categories);
  const brandValue = useBrandItems((state) => state.brandValue);
  const maxValue = usePriceValue((state) => state.maxValue);
  const shortItem = useShortItem((state) => state.shortItem);
  const selectedColors = useColorFilter((state) => state.selectedColors);
  const selectedSizes = useSizeFilter((state) => state.selectedSizes);
  const selectedSubcategories = useSubcategoryFilter(
    (state) => state.selectedSubcategories,
  );

  const filtered = useMemo(() => {
    if (!allProducts) return [];

    let result = [...allProducts];

    // search logic
    if (searchValues) {
      const currentSearchItems = searchValues.split(" ").filter(Boolean);

      result = result.filter((sItems) => {
        const categoryText = normalizeCategory(sItems?.category);
        const subcategoryText = normalizeSubcategory(sItems?.subcategory);
        const text = `
          ${sItems?.title}
          ${sItems?.description}
          ${categoryText}
          ${subcategoryText}
          ${sItems?.brand}
          ${Array.isArray(sItems?.tags) ? sItems.tags.join(" ") : ""}
        `.toLowerCase();

        return currentSearchItems.every((word) =>
          text.includes(word.toLowerCase()),
        );
      });
    }

    // category logic — multi-select
    if (categories && categories.length > 0) {
      const normalizedCategories = categories
        .map((item) => normalizeCategory(item))
        .filter(Boolean);

      result = result.filter((item) =>
        normalizedCategories.includes(normalizeCategory(item?.category)),
      );
    }

    if (selectedSubcategories && selectedSubcategories.length > 0) {
      const normalizedSubcategories = selectedSubcategories
        .map((item) => normalizeSubcategory(item))
        .filter(Boolean);

      result = result.filter((item) =>
        normalizedSubcategories.includes(
          normalizeSubcategory(item?.subcategory),
        ),
      );
    }

    // brand logic
    if (brandValue && brandValue.length > 0) {
      result = result.filter((b) => brandValue.includes(b.brand));
    }

    // price logic
    if (maxValue && maxValue > 0) {
      result = result.filter((p) => p.price <= maxValue);
    }

    // color logic — match against product variants
    if (selectedColors.length > 0) {
      result = result.filter((product) => {
        const variants = Array.isArray(product.variants)
          ? product.variants
          : [];
        return variants.some((v) =>
          selectedColors.some(
            (c) => v?.color?.toLowerCase() === c.toLowerCase(),
          ),
        );
      });
    }

    // size logic — match against product variants
    if (selectedSizes.length > 0) {
      result = result.filter((product) => {
        const variants = Array.isArray(product.variants)
          ? product.variants
          : [];
        return variants.some((v) =>
          selectedSizes.some((s) => v?.size?.toLowerCase() === s.toLowerCase()),
        );
      });
    }

    // sorting logic
    switch (shortItem) {
      case "price-low":
        result = [...result].sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result = [...result].sort((a, b) => b.price - a.price);
        break;

      case "rating":
        result = [...result].sort((a, b) => b.rating - a.rating);
        break;

      case "latest":
        result = [...result].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        );
        break;

      case "popularity":
        result = [...result].sort(
          (a, b) => (b.reviews?.length || 0) - (a.reviews?.length || 0),
        );
        break;

      default:
        break;
    }

    return result;
  }, [
    searchValues,
    categories,
    brandValue,
    maxValue,
    selectedColors,
    selectedSizes,
    selectedSubcategories,
    shortItem,
    allProducts,
  ]);

  return filtered;
};

export default useFilteredProducts;
