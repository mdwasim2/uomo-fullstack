"use client";

import { getProductBySlugApi } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useProductBySlug = (slug) => {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: () => getProductBySlugApi(slug),
    enabled: Boolean(slug),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: false,
  });
};

export default useProductBySlug;
