"use client";

import { allProuct } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useAllProduct = ({ search = "", initialProducts } = {}) =>
  useQuery({
    queryKey: ["all-products", search],
    queryFn: () => allProuct({ search }),
    // The first products arrive with the page; the rest replace them
    placeholderData: initialProducts?.length ? initialProducts : undefined,
  });

export default useAllProduct;
