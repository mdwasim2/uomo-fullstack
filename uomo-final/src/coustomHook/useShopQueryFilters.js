"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import useCategory from "@/store/category";

// Lets links such as /shop?category=Women open the shop already filtered
const useShopQueryFilters = () => {
  const category = useSearchParams().get("category");
  const setCategoryItem = useCategory((state) => state.setCategoryItem);

  useEffect(() => {
    if (category) setCategoryItem(category);
  }, [category, setCategoryItem]);
};

export default useShopQueryFilters;
