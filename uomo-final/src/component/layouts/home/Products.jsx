"use client";

import Container from "@/component/common/Container";
import NotFoundPage from "@/component/common/NotFoundPage";
import Product from "@/component/common/Product";
import ProductSkeleton from "@/component/common/ProductSkeleton";
import useHomeProducts from "@/coustomHook/useHomeProducts";
import { homeTrendyFilters } from "@/helper/projectArrayObj";
import { useMemo, useState } from "react";
import UnderlineLink from "./UnderlineLink";

const VISIBLE_COUNT = 8;

// Take one product from each category in turn so the grid shows the full range
const mixCategories = (products) => {
  const groups = new Map();
  products.forEach((item) => {
    const key = item?.category || "";
    groups.set(key, [...(groups.get(key) || []), item]);
  });
  const lists = [...groups.values()];
  const longest = Math.max(0, ...lists.map((list) => list.length));
  return Array.from({ length: longest }, (_, index) =>
    lists.map((list) => list[index]).filter(Boolean),
  ).flat();
};

const Products = ({ initialProducts = [], topProducts = [] }) => {
  const [activeFilter, setActiveFilter] = useState(homeTrendyFilters[0].filter);
  const { data, isLoading, isError } = useHomeProducts({
    initialData: initialProducts,
  });

  const products = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const visibleProducts = useMemo(() => {
    const byFilter = {
      all: () => mixCategories(products),
      newArrivals: () => products, // the API returns the newest first
      bestSeller: () => topProducts,
    };
    return byFilter[activeFilter]().slice(0, VISIBLE_COUNT);
  }, [products, topProducts, activeFilter]);

  if (isError && !products.length) return <NotFoundPage />;

  const filters = homeTrendyFilters.filter(
    (item) => item.filter !== "bestSeller" || topProducts.length > 0,
  );

  return (
    <section className="mt-12 lg:mt-24">
      <Container>
        <h2 className="head_35_regular text-center font-medium! text-head">
          OUR TRENDY <span className="font-bold">PRODUCTS</span>
        </h2>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 lg:mt-6 lg:gap-x-12.5">
          {filters.map(({ label, filter }) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter)}
                className={`cursor-pointer border-b-2 pb-1 texts_16_medium transition-colors duration-300 ${
                  isActive
                    ? "border-head text-head"
                    : "border-transparent text-second hover:text-head"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-7.5 lg:grid-cols-4">
          {isLoading && !products.length
            ? Array.from({ length: VISIBLE_COUNT }, (_, index) => (
                <ProductSkeleton key={index} />
              ))
            : visibleProducts.map((item) => (
                <Product
                  key={item.id}
                  imgSrc={item.thumbnail}
                  imgAlt={item.title}
                  catagory={item.category}
                  itemName={item.title}
                  itemPrice={item.price}
                  id={item.id}
                  product={item}
                />
              ))}
        </div>
        <div className="mt-8 text-center lg:mt-10">
          <UnderlineLink to="/shop">See all products</UnderlineLink>
        </div>
      </Container>
    </section>
  );
};

export default Products;
