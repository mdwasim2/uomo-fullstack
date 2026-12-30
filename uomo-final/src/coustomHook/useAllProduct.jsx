"use client";

import { allProuct } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";
import React from "react";

const useAllProduct = ({ search = "", limit = 1000, page = 1 } = {}) => {
  return useQuery({
    queryKey: ["all-products", search, limit, page],
    queryFn: () => allProuct({ search, limit, page }),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: false,
  });
};

export default useAllProduct;
