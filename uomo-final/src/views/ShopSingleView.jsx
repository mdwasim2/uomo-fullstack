"use client";

import React from "react";
import { useParams } from "react-router-dom";
import NotFoundPage from "@/component/common/NotFoundPage";
import ProductDetails from "@/component/shopMain/shopSingle/ProductDetails";
import ShopSingleSkeleton from "@/component/shopMain/shopSingle/ShopSingleSkeleton";
import useProductBySlug from "@/coustomHook/useProductBySlug";

const ShopSingleView = () => {
  const { slug } = useParams();

  const {
    data: productItems,
    isError: allProductDataError,
    isLoading: allProcutDataLoading,
  } = useProductBySlug(slug);

  if (allProcutDataLoading) {
    return <ShopSingleSkeleton />;
  }

  if (allProductDataError || !productItems) {
    return <NotFoundPage />;
  }

  return (
    <ProductDetails key={productItems.id} product={productItems} />
  );
};

export default ShopSingleView;
