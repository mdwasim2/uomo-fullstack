"use client";

import { getJournalBySlugApi } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useJournalBySlug = (slug) => {
  return useQuery({
    queryKey: ["journal", slug],
    queryFn: () => getJournalBySlugApi(slug),
    enabled: Boolean(slug),
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export default useJournalBySlug;
