"use client";

import { allPartnerCompanies } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const usePartnerCompanies = () => {
  return useQuery({
    queryKey: ["partner-companies"],
    queryFn: () => allPartnerCompanies({ limit: 6 }),
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
};

export default usePartnerCompanies;
