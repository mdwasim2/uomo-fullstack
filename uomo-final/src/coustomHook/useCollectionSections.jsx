"use client";

import { allCollectionSections } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useCollectionSections = () => {
  return useQuery({
    queryKey: ["collection-sections"],
    queryFn: allCollectionSections,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export default useCollectionSections;
