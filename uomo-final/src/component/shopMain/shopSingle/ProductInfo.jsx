"use client";

import { useRef, useState } from "react";
import { FiPlus } from "react-icons/fi";
import Container from "@/component/common/Container";
import ProductReviews from "@/component/reviews/ProductReviews";
import useProductReviews from "@/coustomHook/useProductReviews";
import { sortSizes } from "@/lib/product";

/** The API cleans this HTML when the product is saved. */
const Description = ({ product }) =>
  product.description ? (
    <div
      className="rich_text text-head"
      dangerouslySetInnerHTML={{ __html: product.description }}
    />
  ) : (
    <p className="texts_16_regular text-second">
      There is no description for this product yet.
    </p>
  );

const Specifications = ({ product }) => {
  const list = (key) => [
    ...new Set(product.variants.map((item) => item[key]).filter(Boolean)),
  ];
  const rows = [
    ["Brand", product.brand],
    ["Category", product.category],
    ["Type", product.subcategory],
    ["Colors", list("color").join(", ")],
    ["Sizes", sortSizes(list("size")).join(", ")],
    ...(product.attributes || []).map(({ name, value }) => [name, value]),
  ].filter(([, value]) => value);

  return (
    <dl className="divide-y divide-footer texts_16_regular text-head">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-[110px_1fr] gap-4 py-3 sm:grid-cols-[180px_1fr]"
        >
          <dt className="text-second">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
};

const useSections = (product) => {
  const { data } = useProductReviews(product.id);
  const count = data?.total ?? product.reviewCount;
  return [
    ["description", "Description", <Description key="1" product={product} />],
    ["details", "Details", <Specifications key="2" product={product} />],
    [
      "reviews",
      `Reviews (${count})`,
      <ProductReviews key="3" product={product} />,
    ],
  ];
};

export const ProductTabs = ({ product }) => {
  const sections = useSections(product);
  const [active, setActive] = useState("description");
  const listRef = useRef(null);

  const handleKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const index = sections.findIndex(([key]) => key === active);
    const next = (index + step + sections.length) % sections.length;
    setActive(sections[next][0]);
    listRef.current?.children[next]?.focus();
  };

  return (
    <Container className="pt-6 lg:pt-10">
      <div
        ref={listRef}
        role="tablist"
        aria-label="Product information"
        onKeyDown={handleKeyDown}
        className="flex justify-center gap-6 border-b border-footer sm:gap-12"
      >
        {sections.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`tab-${key}`}
            aria-selected={active === key}
            aria-controls={`panel-${key}`}
            tabIndex={active === key ? 0 : -1}
            onClick={() => setActive(key)}
            className={`-mb-px border-b-2 py-3 texts_16_medium ${active === key ? "border-head text-head" : "border-transparent text-second hover:text-head"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {sections.map(([key, , content]) => (
        <div
          key={key}
          role="tabpanel"
          id={`panel-${key}`}
          aria-labelledby={`tab-${key}`}
          hidden={active !== key}
          className="mx-auto max-w-[760px] pt-8 lg:pt-10"
        >
          {content}
        </div>
      ))}
    </Container>
  );
};

export const ProductAccordion = ({ product }) => (
  <div className="border-t border-footer">
    {useSections(product).map(([key, label, content], index) => (
      <details
        key={key}
        open={index === 0}
        className="group border-b border-footer"
      >
        <summary className="flex list-none items-center justify-between py-5 texts_16_medium text-head [&::-webkit-details-marker]:hidden">
          {label}
          <FiPlus
            size={18}
            aria-hidden="true"
            className="transition-transform duration-200 group-open:rotate-45"
          />
        </summary>
        <div className="pb-8">{content}</div>
      </details>
    ))}
  </div>
);
