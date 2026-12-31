"use client";

import Container from "@/component/common/Container";
import ProductCarousel from "@/component/common/ProductCarousel";
import SectionTitle from "@/component/layouts/home/SectionTitle";
import { productLayouts } from "@/helper/layoutVariants";
import { ProductAccordion, ProductTabs } from "./ProductInfo";
import Top from "./Top";

const ProductDetails = ({ product, layout = 1 }) => {
  const config = productLayouts[layout] || productLayouts[1];
  const related = product.relatedProducts || [];

  return (
    <div className="pb-16 lg:pb-24">
      <Top product={product} layout={config} />
      {config.details === "tabs" && <ProductTabs product={product} />}
      {config.details === "accordion" && (
        <Container>
          <ProductAccordion product={product} />
        </Container>
      )}
      {related.length > 0 && (
        <section className="pt-16 lg:pt-24">
          <Container>
            <SectionTitle className="pb-6 lg:pb-9">
              You may also like
            </SectionTitle>
            <ProductCarousel products={related} />
          </Container>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
