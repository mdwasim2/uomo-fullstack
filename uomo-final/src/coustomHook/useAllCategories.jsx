"use client";

import { allCategories } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useAllCategories = (initialData) => {
  return useQuery({
    initialData,
    initialDataUpdatedAt: initialData ? Date.now() : undefined,
    queryKey: ["all-categories"],
    queryFn: allCategories,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export default useAllCategories;
