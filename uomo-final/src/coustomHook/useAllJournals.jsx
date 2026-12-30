"use client";

import { allJournals } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useAllJournals = () => {
  return useQuery({
    queryKey: ["all-journals"],
    queryFn: allJournals,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export default useAllJournals;
