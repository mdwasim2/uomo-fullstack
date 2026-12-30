"use client";

import { getProductReviewsApi } from "@/api/apiInstans";
import { useQuery } from "@tanstack/react-query";

const useProductReviews = (productId) =>
  useQuery({
    queryKey: ["product-reviews", productId],
    queryFn: () => getProductReviewsApi(productId),
    enabled: Boolean(productId),
    retry: false,
  });

export default useProductReviews;
