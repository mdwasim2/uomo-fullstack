"use client";

import Container from "@/component/common/Container";
import ProductReviews from "@/component/reviews/ProductReviews";

const Item = ({ title, open, children }) => (
  <details open={open} className="group border-b border-footer">
    <summary className="flex cursor-pointer list-none items-center justify-between py-5 texts_16_medium text-head uppercase">
      {title}
      <span aria-hidden="true" className="text-xl group-open:rotate-45">
        +
      </span>
    </summary>
    <div className="pb-7">{children}</div>
  </details>
);

const ProductAccordion = ({ product, inline }) => {
  const variants = (product?.variants || []).filter(Boolean);
  const list = (key) =>
    [...new Set(variants.map((item) => item[key]).filter(Boolean))].join(", ");
  const details = [
    ["Brand", product?.brand],
    ["Category", product?.category],
    ["Colors", list("color")],
    ["Sizes", list("size")],
    ["SKU", product?.sku],
  ].filter(([, value]) => value);

  const content = (
    <div className="border-t border-footer">
      <Item title="Description" open>
        {/<[^>]+>/.test(product?.description || "") ? (
          <div
            className="texts_14_regular leading-7 text-head"
            dangerouslySetInnerHTML={{ __html: product.description }}
          />
        ) : (
          <p className="texts_14_regular leading-7 text-head">
            {product?.description || "No description yet."}
          </p>
        )}
      </Item>
      <Item title="Additional information">
        <dl className="space-y-3 texts_14_regular text-head">
          {details.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[120px_1fr]">
              <dt className="text-second">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Item>
      <Item title="Reviews">
        <ProductReviews product={product} />
      </Item>
    </div>
  );

  return inline ? (
    <div className="mt-10">{content}</div>
  ) : (
    <Container>{content}</Container>
  );
};

export default ProductAccordion;
