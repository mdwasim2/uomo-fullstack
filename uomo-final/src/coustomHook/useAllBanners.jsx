"use client";

import { allBanners } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useAllBanners = (initialData) => {
  return useQuery({
    initialData,
    initialDataUpdatedAt: initialData ? Date.now() : undefined,
    queryKey: ["all-banners"],
    queryFn: allBanners,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

export default useAllBanners;
