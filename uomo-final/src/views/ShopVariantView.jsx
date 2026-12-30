"use client";

import { useState } from "react";
import { FiSliders, FiX } from "react-icons/fi";
import { Link } from "react-router-dom";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import shopBanner from "@/assets/images/shop-banner.webp";
import Breadcrumbs from "@/component/common/Breadcrumbs";
import Container from "@/component/common/Container";
import EmptyState from "@/component/common/EmptyState";
import Images from "@/component/common/Images";
import Price from "@/component/common/Price";
import Product from "@/component/common/Product";
import ProductSkeleton from "@/component/common/ProductSkeleton";
import Sheet from "@/component/common/Sheet";
import ShopFacets from "@/component/shopMain/shop/ShopFacets";
import useAllProduct from "@/coustomHook/useAllProduct";
import useShopFilters from "@/coustomHook/useShopFilters";
import { formatBDT } from "@/lib/money";
import { isSoldOut, productPath } from "@/lib/product";
import { useCategoryTree } from "@/lib/settingsContext";
import {
  SORT_OPTIONS,
  countFilters,
  filterProducts,
  sameText,
} from "@/lib/shopFilters";

const PAGE_SIZE = 12;

const headingFor = ({ search, category, subcategory, sale }) => {
  if (search) return `“${search}”`;
  if (subcategory.length === 1) return subcategory[0];
  if (category.length === 1) return category[0];
  return sale ? "On sale" : "Shop";
};

const CategoryTabs = ({ shop }) => {
  const categories = useCategoryTree();
  const selected = shop.filters.category;

  return (
    <ul className="flex flex-wrap gap-x-8 gap-y-2">
      {["", ...categories.map((item) => item.title)].map((title) => {
        const isActive = title
          ? selected.length === 1 && sameText(selected[0], title)
          : selected.length === 0;
        return (
          <li key={title || "all"}>
            <button
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                shop.change({ category: title ? [title] : [], subcategory: [] })
              }
              className={`border-b-2 py-1 texts_16_medium ${isActive ? "border-current" : "border-transparent hover:border-current"}`}
            >
              {title || "All"}
            </button>
          </li>
        );
      })}
    </ul>
  );
};

const CategoryStrip = ({ title, shop }) => (
  <Container className="pt-10">
    <h1 className="head_35_bold pb-8 text-center text-head">{title}</h1>
    <ul className="flex flex-wrap justify-center gap-8">
      {useCategoryTree().map((item) => (
        <li key={item._id}>
          <button
            type="button"
            aria-pressed={shop.filters.category.some((name) =>
              sameText(name, item.title),
            )}
            onClick={() =>
              shop.change({ category: [item.title], subcategory: [] })
            }
            className="group w-[110px] lg:w-[150px]"
          >
            <span className="block aspect-square overflow-hidden rounded-full bg-secondbg">
              <Images
                imgSrc={item.image}
                sizes="150px"
                className="h-full w-full object-cover object-top"
              />
            </span>
            <span className="mt-3 inline-block border-b-2 border-transparent texts_16_medium text-head group-aria-pressed:border-head">
              {item.title}
            </span>
          </button>
        </li>
      ))}
    </ul>
  </Container>
);

const Header = ({ type, title, shop }) => {
  if (type === "none") return <h1 className="sr-only">{title}</h1>;
  if (type === "categories") return <CategoryStrip title={title} shop={shop} />;
  if (type === "title" || type === "dark") {
    return (
      <div
        className={
          type === "dark"
            ? "bg-head py-14 text-white lg:py-20"
            : "pt-10 text-head"
        }
      >
        <Container>
          <h1 className="head_35_bold pb-4">{title}</h1>
          <CategoryTabs shop={shop} />
        </Container>
      </div>
    );
  }

  const banner = (
    <div className="relative overflow-hidden bg-[#e9e4df] py-10 text-head lg:py-20">
      <Images
        imgSrc={shopBanner}
        priority
        sizes="(min-width: 768px) 38vw, 1px"
        className="absolute inset-y-0 right-0 hidden h-full w-[38%] object-cover object-top md:block"
      />
      <Container className="relative">
        <div className="md:max-w-[60%]">
          <h1 className="pb-4 text-[clamp(36px,6vw,84px)] font-bold leading-[1.05] [overflow-wrap:anywhere]">
            {title}
          </h1>
          <CategoryTabs shop={shop} />
        </div>
      </Container>
    </div>
  );
  return type === "boxed" ? (
    <Container className="pt-6">{banner}</Container>
  ) : (
    banner
  );
};

const Slider = ({ products }) => (
  <Swiper
    modules={[Autoplay, Pagination]}
    pagination={{ clickable: true }}
    autoplay={{ delay: 6000, pauseOnMouseEnter: true }}
    className="uomo_dots mb-8 w-full bg-secondbg"
  >
    {products.slice(0, 3).map((product) => (
      <SwiperSlide key={product.id}>
        <Link
          to={productPath(product)}
          className="grid h-[260px] grid-cols-2 items-center lg:h-[340px]"
        >
          <span className="p-6 lg:p-12">
            <span className="line-clamp-3 head_26_medium text-head">
              {product.title}
            </span>
            <span className="mt-4 inline-block border-b-2 border-head uppercase texts_14_medium text-head">
              Shop now
            </span>
          </span>
          <Images
            imgSrc={product.thumbnail}
            sizes="50vw"
            className="h-full w-full object-cover object-top"
          />
        </Link>
      </SwiperSlide>
    ))}
  </Swiper>
);

const ListRow = ({ product }) => (
  <article className="grid grid-cols-[120px_1fr] gap-5 border-b border-footer pb-7 sm:grid-cols-[220px_1fr] sm:gap-8">
    <Link
      to={productPath(product)}
      tabIndex={-1}
      aria-hidden="true"
      className="aspect-[3/4] overflow-hidden bg-secondbg"
    >
      <Images
        imgSrc={product.thumbnail}
        sizes="220px"
        className="h-full w-full object-cover object-top"
      />
    </Link>
    <div className="self-center">
      <p className="texts_14_regular text-second">
        {product.brand || product.category}
      </p>
      <h2 className="texts_18_medium text-head">{product.title}</h2>
      <Price product={product} />
      <p className="pb-4 texts_14_regular text-second">
        {isSoldOut(product) ? "Sold out" : "In stock"}
      </p>
      <Link to={productPath(product)} className="btn">
        View product
      </Link>
    </div>
  </article>
);

const COLUMNS = {
  2: "grid-cols-2",
  3: "grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
};

const Results = ({ products, view, cols, promo }) => {
  const card = (product, index) => (
    <Product
      key={product.id}
      product={product}
      priority={index < 2}
      headingLevel="h2"
    />
  );

  if (view === "list") {
    return (
      <div className="space-y-7">
        {products.map((product) => (
          <ListRow key={product.id} product={product} />
        ))}
      </div>
    );
  }
  if (view === "horizontal") {
    return (
      <div
        tabIndex={0}
        role="region"
        aria-label="Products, scroll sideways"
        className="relative flex snap-x gap-6 overflow-x-auto pb-6"
      >
        {products.map((product, index) => (
          <div
            key={product.id}
            className="w-[250px] shrink-0 snap-start lg:w-[330px]"
          >
            {card(product, index)}
          </div>
        ))}
      </div>
    );
  }
  if (view === "masonry") {
    return (
      <div className="columns-2 gap-6 lg:columns-3">
        {products.map((product, index) => (
          <div
            key={product.id}
            className={`mb-6 break-inside-avoid ${index % 3 === 1 ? "lg:pt-14" : ""}`}
          >
            {card(product, index)}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={`grid gap-x-3.5 gap-y-8 md:gap-x-7.5 ${COLUMNS[cols]}`}>
      {products.map((product, index) => (
        <div key={product.id} className="contents">
          {promo && index === 3 && (
            <Link
              to="/collection"
              className="col-span-full bg-secondbg px-8 py-12 text-center text-head"
            >
              <span className="block head_26_medium">
                Browse the full collections
              </span>
              <span className="mt-3 inline-block border-b-2 border-head uppercase texts_14_medium">
                View collections
              </span>
            </Link>
          )}
          {card(product, index)}
        </div>
      ))}
    </div>
  );
};

const LISTS = ["category", "subcategory", "brand", "color", "size"];

const ActiveFilters = ({ shop }) => {
  const { filters, change, toggle, clear } = shop;
  const chips = [
    ...LISTS.flatMap((key) =>
      filters[key].map((value) => [value, () => toggle(key, value)]),
    ),
    ...(filters.search
      ? [[`Search: ${filters.search}`, () => change({ search: "" })]]
      : []),
    ...(filters.maxPrice
      ? [
          [
            `Up to ${formatBDT(filters.maxPrice)}`,
            () => change({ maxPrice: 0 }),
          ],
        ]
      : []),
    ...(filters.sale ? [["On sale", () => change({ sale: false })]] : []),
  ];
  if (!chips.length) return null;

  return (
    <ul className="flex flex-wrap items-center gap-2 pb-6">
      {chips.map(([label, remove]) => (
        <li key={label}>
          <button
            type="button"
            onClick={remove}
            aria-label={`Remove filter ${label}`}
            className="flex h-9 items-center gap-2 bg-secondbg pl-3 pr-2 texts_14_regular text-head hover:bg-footer"
          >
            {label} <FiX size={16} />
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={clear}
          className="h-9 px-2 texts_14_regular text-second underline underline-offset-4 hover:text-head"
        >
          Clear all
        </button>
      </li>
    </ul>
  );
};

/** The shop, drawn with one of the layouts in helper/layoutVariants.js. */
const ShopVariantView = ({ config, initialProducts }) => {
  const shop = useShopFilters();
  const { filters } = shop;
  const {
    data: allProducts = [],
    isLoading,
    isError,
    isPlaceholderData,
    refetch,
  } = useAllProduct({ initialProducts });
  const products = filterProducts(allProducts, filters);
  const [cols, setCols] = useState(config.cols || 4);
  const [isFilterOpen, setIsFilterOpen] = useState(Boolean(config.startOpen));
  // Which page is shown, kept for the filters it was opened with
  const filterKey = JSON.stringify(filters);
  const [paging, setPaging] = useState({ key: filterKey, page: 1 });
  const page = paging.key === filterKey ? paging.page : 1;
  const setPage = (next) => setPaging({ key: filterKey, page: next });

  const isSide = config.filters === "left" || config.filters === "right";
  const isPaged = config.load === "pages";
  const pageCount = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const visible = products.slice(
    isPaged ? (page - 1) * PAGE_SIZE : 0,
    page * PAGE_SIZE,
  );
  const title = headingFor(filters);
  const filterCount = countFilters(filters);
  const isCounting = isLoading || isPlaceholderData;

  return (
    <div className="pb-16 lg:pb-24">
      <Header type={config.header} title={title} shop={shop} />
      <Container className="pt-6 lg:pt-9">
        <div
          className={
            isSide
              ? `lg:grid lg:gap-12 ${config.filters === "left" ? "lg:grid-cols-[230px_1fr]" : "lg:grid-cols-[1fr_230px]"}`
              : ""
          }
        >
          {isSide && (
            <aside
              aria-label="Filters"
              className={`max-lg:hidden ${config.filters === "right" ? "order-2" : ""}`}
            >
              <ShopFacets products={allProducts} shop={shop} />
            </aside>
          )}
          <div className="min-w-0">
            {config.slider && allProducts.length > 0 && (
              <Slider products={allProducts} />
            )}
            <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pb-6">
              <Breadcrumbs
                items={[
                  ...(title === "Shop" ? [] : [["Shop", "/shop"]]),
                  [title],
                ]}
              />
              <div className="flex items-center gap-5 max-md:w-full max-md:justify-between lg:gap-7">
                <label className="texts_14_medium text-head">
                  <span className="sr-only">Sort products</span>
                  <select
                    value={filters.sort}
                    onChange={(event) =>
                      shop.change({ sort: event.target.value })
                    }
                    className="h-10 bg-transparent"
                  >
                    {SORT_OPTIONS.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                {!config.view && (
                  <div
                    role="group"
                    aria-label="Columns"
                    className="hidden items-center gap-1 md:flex"
                  >
                    <span className="pr-1 texts_14_medium text-head">View</span>
                    {[2, 3, 4].map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={cols === option}
                        aria-label={`${option} columns`}
                        onClick={() => setCols(option)}
                        className={`h-10 w-7 texts_14_medium ${cols === option ? "text-head underline decoration-2 underline-offset-4" : "text-second hover:text-head"}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  aria-expanded={isFilterOpen}
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className={`flex h-10 items-center gap-2 texts_14_medium text-head hover:text-red ${isSide ? "lg:hidden" : ""}`}
                >
                  <FiSliders size={16} />
                  Filter{filterCount > 0 && ` (${filterCount})`}
                </button>
              </div>
            </div>

            {config.filters === "collapse" && isFilterOpen && (
              <div className="mb-8 border-y border-footer py-7">
                <ShopFacets
                  products={allProducts}
                  shop={shop}
                  className="grid grid-cols-2 gap-8 lg:grid-cols-3 xl:grid-cols-6"
                />
              </div>
            )}

            <ActiveFilters shop={shop} />

            {isLoading && (
              <div className={`grid gap-6 ${COLUMNS[4]}`}>
                {Array.from({ length: 8 }, (_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            )}
            {isError && !allProducts.length && (
              <EmptyState
                title="Products could not be loaded"
                text="Check your connection and try again."
                action="Try again"
                onAction={() => refetch()}
              />
            )}
            {!isCounting && !isError && products.length === 0 && (
              <EmptyState
                title="No products match"
                text="Remove a filter to see more."
                action="Clear filters"
                onAction={shop.clear}
              />
            )}

            <Results
              products={visible}
              view={config.view}
              cols={cols}
              promo={config.promo}
            />

            {isPaged && pageCount > 1 && (
              <nav
                aria-label="Pages"
                className="flex flex-wrap justify-center gap-2 pt-12"
              >
                {Array.from({ length: pageCount }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Page ${index + 1}`}
                    aria-current={index + 1 === page ? "page" : undefined}
                    onClick={() => {
                      setPage(index + 1);
                      window.scrollTo({ top: 0 });
                    }}
                    className={`h-10 w-10 border texts_14_medium ${index + 1 === page ? "border-head bg-head text-white" : "border-footer text-head hover:border-head"}`}
                  >
                    {index + 1}
                  </button>
                ))}
              </nav>
            )}
            {!isPaged && !isCounting && products.length > 0 && (
              <div className="pt-12 text-center">
                <p role="status" className="pb-4 texts_14_regular text-second">
                  Showing {visible.length} of {products.length}
                </p>
                {visible.length < products.length && (
                  <button
                    type="button"
                    onClick={() => setPage(page + 1)}
                    className="btn btn-outline"
                  >
                    Show more
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </Container>

      {config.filters !== "collapse" && (
        <Sheet
          open={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          title="Filter"
          footer={
            <button
              type="button"
              onClick={() => setIsFilterOpen(false)}
              className="btn w-full"
            >
              Show {products.length}{" "}
              {products.length === 1 ? "product" : "products"}
            </button>
          }
        >
          <div className="p-6">
            <ShopFacets products={allProducts} shop={shop} />
          </div>
        </Sheet>
      )}
    </div>
  );
};

export default ShopVariantView;
