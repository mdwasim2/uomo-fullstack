"use client";

import { allSpringCollections } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useAllSpringCollections = (initialData) => {
  return useQuery({
    initialData,
    initialDataUpdatedAt: initialData ? Date.now() : undefined,
    queryKey: ["all-spring-collections"],
    queryFn: allSpringCollections,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export default useAllSpringCollections;
