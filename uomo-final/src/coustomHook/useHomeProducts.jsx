"use client";

import { homeProducts } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useHomeProducts = ({ initialData } = {}) => {
  return useQuery({
    queryKey: ["home-products"],
    queryFn: homeProducts,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: false,
    initialData,
  });
};

export default useHomeProducts;
