"use client";

import { allProductThirty } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useAllProductThirty = () => {
  return useQuery({
    queryKey: ["allproduct"],
    queryFn: allProductThirty,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

export default useAllProductThirty;
