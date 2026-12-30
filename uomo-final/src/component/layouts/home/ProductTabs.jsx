"use client";

import { useState } from "react";
import Container from "@/component/common/Container";
import Product from "@/component/common/Product";
import { normalizeProduct } from "@/lib/product";
import SectionTitle from "./SectionTitle";
import UnderlineLink from "./UnderlineLink";

// One product from each category in turn, so the grid shows the full range
const mixCategories = (products) => {
  const groups = new Map();
  products.forEach((item) => {
    groups.set(item.category, [...(groups.get(item.category) || []), item]);
  });
  const lists = [...groups.values()];
  const longest = Math.max(0, ...lists.map((list) => list.length));
  return Array.from({ length: longest }, (_, index) =>
    lists.map((list) => list[index]).filter(Boolean),
  ).flat();
};

const ProductTabs = ({ settings, data }) => {
  const [active, setActive] = useState("all");
  const newest = (data?.newest || []).map(normalizeProduct);
  const bestSellers = (data?.bestSellers || []).map(normalizeProduct);
  if (!newest.length) return null;

  const tabs = [
    ["all", "All", mixCategories(newest)],
    ["new", "New arrivals", newest],
    ...(settings.showBestSellers && bestSellers.length
      ? [["best", "Best sellers", bestSellers]]
      : []),
  ];
  const [, , products] = tabs.find(([key]) => key === active) || tabs[0];

  return (
    <section className="mt-12 lg:mt-24">
      <Container>
        <SectionTitle>{settings.title}</SectionTitle>
        <div
          role="group"
          aria-label="Show"
          className="mt-4 flex flex-wrap justify-center gap-x-6 lg:mt-6 lg:gap-x-12"
        >
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={active === key}
              onClick={() => setActive(key)}
              className={`border-b-2 py-1 uppercase texts_16_medium ${
                active === key
                  ? "border-head text-head"
                  : "border-transparent text-second hover:text-head"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-3 md:gap-x-7.5 lg:grid-cols-4">
          {products.slice(0, settings.limit || 8).map((product) => (
            <Product key={product.id} product={product} />
          ))}
        </div>
        {settings.buttonLabel && (
          <div className="mt-8 text-center lg:mt-10">
            <UnderlineLink to={settings.buttonUrl}>
              {settings.buttonLabel}
            </UnderlineLink>
          </div>
        )}
      </Container>
    </section>
  );
};

export default ProductTabs;
