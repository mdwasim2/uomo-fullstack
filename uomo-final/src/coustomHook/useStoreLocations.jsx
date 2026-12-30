"use client";

import { getStoreLocationsApi } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useStoreLocations = ({ search = "" } = {}) => {
  return useQuery({
    queryKey: ["store-locations", search],
    queryFn: () => getStoreLocationsApi({ search }),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export default useStoreLocations;
