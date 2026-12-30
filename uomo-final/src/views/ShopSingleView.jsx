"use client";

import React from "react";
import { useParams } from "react-router-dom";
import NotFoundPage from "@/component/common/NotFoundPage";
import Top from "@/component/shopMain/shopSingle/Top";
import Tabs_desc from "@/component/shopMain/shopSingle/Tabs_desc";
import Trend_product from "@/component/shopMain/shopSingle/Trend_product";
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
    <>
      <Top product={productItems} />
      <Tabs_desc product={productItems} />
      <Trend_product currentProduct={productItems} />
    </>
  );
};

export default ShopSingleView;
