"use client";

import { allLimitedEditions } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useAllLimitedEditions = ({ initialData } = {}) => {
  return useQuery({
    queryKey: ["all-limited-editions"],
    queryFn: allLimitedEditions,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: false,
    initialData,
  });
};

export default useAllLimitedEditions;
