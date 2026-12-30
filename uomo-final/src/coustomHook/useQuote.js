"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { quoteOrderApi } from "@/api/apiInstans";
import useCartStore from "@/store/cartSlice";

export const toOrderItems = (cartItems) =>
  cartItems.map((item) => ({
    product: item.productId,
    variantId: item.variantId || undefined,
    quantity: item.quantity,
  }));

/**
 * Totals for the cart from the API: today's prices, the coupon and delivery.
 * The browser never works out an amount that is going to be charged.
 */
const useQuote = ({ district = "", city = "", email = "" } = {}) => {
  const cartItems = useCartStore((state) => state.cartItems);
  const couponCode = useCartStore((state) => state.couponCode);
  const applyPrices = useCartStore((state) => state.applyPrices);
  const items = toOrderItems(cartItems);

  const query = useQuery({
    queryKey: ["quote", items, couponCode, district, city, email],
    queryFn: () =>
      quoteOrderApi({
        items,
        couponCode: couponCode || undefined,
        district: district || undefined,
        city: city || undefined,
        email: email || undefined,
      }),
    enabled: items.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 15000,
    retry: (count, error) => !error.response && count < 1,
  });

  useEffect(() => {
    if (query.data?.lines) applyPrices(query.data.lines);
  }, [query.data, applyPrices]);

  return query;
};

export default useQuote;
