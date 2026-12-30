"use client";

import { productLayouts } from "@/helper/layoutVariants";
import ProductAccordion from "./ProductAccordion";
import Tabs_desc from "./Tabs_desc";
import Top from "./Top";
import Trend_product from "./Trend_product";

const ProductDetails = ({ product, layout = 1 }) => {
  const config = productLayouts[layout];
  return (
    <>
      <Top product={product} layout={config} />
      {config.details === "tabs" && <Tabs_desc product={product} />}
      {config.details === "accordion" && <ProductAccordion product={product} />}
      <Trend_product currentProduct={product} />
    </>
  );
};

export default ProductDetails;
