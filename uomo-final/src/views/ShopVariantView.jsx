"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import Product from "@/component/common/Product";
import ProductSkeleton from "@/component/common/ProductSkeleton";
import ShopFacets from "@/component/shopMain/shop/ShopFacets";
import useAllCategories from "@/coustomHook/useAllCategories";
import useAllProduct from "@/coustomHook/useAllProduct";
import useFilteredProducts from "@/coustomHook/useFilteredProducts";
import useShopQueryFilters from "@/coustomHook/useShopQueryFilters";
import allImages from "@/helper/imagesProvider";
import { sortOptions } from "@/helper/projectArrayObj";
import { formatBDT } from "@/lib/money";
import useCategory from "@/store/category";
import useShortItem from "@/store/short";

const PAGE_SIZE = 12;

const Card = ({ product }) => (
  <Product
    imgSrc={product.thumbnail}
    imgAlt={product.title}
    catagory={product.category}
    itemName={product.title}
    itemPrice={product.price}
    id={product.id}
    product={product}
  />
);

const CategoryTabs = ({ light }) => {
  const { data: categories = [] } = useAllCategories();
  const selected = useCategory((state) => state.categories);
  const setCategoryItem = useCategory((state) => state.setCategoryItem);
  const options = ["", ...categories.map((item) => item.title)];

  return (
    <div className="flex flex-wrap gap-x-8 gap-y-2">
      {options.map((title) => {
        const active = title
          ? selected.length === 1 &&
            selected[0].toLowerCase() === title.toLowerCase()
          : selected.length === 0;
        return (
          <button
            key={title || "all"}
            type="button"
            aria-pressed={active}
            onClick={() => setCategoryItem(title)}
            className={`cursor-pointer border-b-2 pb-1 texts_16_medium uppercase ${light ? "text-white" : "text-head"} ${active ? "border-current" : "border-transparent"}`}
          >
            {title || "All"}
          </button>
        );
      })}
    </div>
  );
};

const CategoryStrip = () => {
  const { data: categories = [] } = useAllCategories();
  const setCategoryItem = useCategory((state) => state.setCategoryItem);
  return (
    <Container className="pt-10">
      <h1 className="head_35_bold pb-8 text-center text-head">Shop</h1>
      <div className="flex flex-wrap justify-center gap-8">
        {categories.map((item) => (
          <button
            key={item._id}
            type="button"
            onClick={() => setCategoryItem(item.title)}
            className="w-[110px] cursor-pointer lg:w-[150px]"
          >
            <span className="block aspect-square overflow-hidden rounded-full bg-[#f5f5f5]">
              <Images
                imgSrc={item.image}
                sizes="150px"
                className="h-full w-full object-cover object-top"
              />
            </span>
            <span className="block pt-3 texts_16_medium text-head">
              {item.title}
            </span>
          </button>
        ))}
      </div>
    </Container>
  );
};

const Header = ({ type }) => {
  if (type === "none") return null;
  if (type === "categories") return <CategoryStrip />;
  if (type === "title" || type === "dark") {
    const dark = type === "dark";
    return (
      <div className={dark ? "bg-head py-14 text-white lg:py-20" : "pt-10"}>
        <Container>
          <h1 className={`head_35_bold pb-4 ${dark ? "" : "text-head"}`}>
            Shop
          </h1>
          <CategoryTabs light={dark} />
        </Container>
      </div>
    );
  }

  const banner = (
    <div className="relative overflow-hidden bg-[#e9e4df] py-14 lg:py-28">
      <Images
        imgSrc={allImages.shopBanner}
        sizes="40vw"
        className="absolute inset-y-0 right-0 h-full w-[38%] object-cover object-top"
      />
      <Container className="relative">
        <div className="max-w-[60%]">
          <h1 className="pb-4 text-[44px] font-bold leading-none text-head lg:text-[90px]">
            Shop
          </h1>
          <CategoryTabs />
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
    autoplay={{ delay: 5000, pauseOnMouseEnter: true }}
    className="mb-8 w-full bg-[#f1ece6]"
  >
    {products.slice(0, 3).map((product) => (
      <SwiperSlide key={product.id}>
        <Link
          to={`/shop-single/${product.slug || product.id}`}
          className="grid h-[260px] grid-cols-2 items-center lg:h-[340px]"
        >
          <span className="p-6 lg:p-12">
            <span className="line-clamp-3 head_26_medium text-head">
              {product.title}
            </span>
            <span className="mt-4 inline-block border-b-2 border-head texts_14_medium text-head">
              SHOP NOW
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
      to={`/shop-single/${product.slug || product.id}`}
      className="aspect-[3/4] overflow-hidden bg-[#f5f5f5]"
    >
      <Images
        imgSrc={product.thumbnail}
        imgAlt={product.title}
        sizes="220px"
        className="h-full w-full object-cover"
      />
    </Link>
    <div className="self-center">
      <p className="texts_14_regular text-second">
        {product.brand || product.category}
      </p>
      <h2 className="texts_18_medium text-head">{product.title}</h2>
      <p className="py-2 texts_16_medium text-head">
        {formatBDT(product.price)}
      </p>
      <p className="pb-4 texts_14_regular text-second">
        {product.stock > 0 ? "In stock" : "Out of stock"}
      </p>
      <Link
        to={`/shop-single/${product.slug || product.id}`}
        className="inline-block bg-head px-7 py-3 texts_14_medium text-white"
      >
        VIEW PRODUCT
      </Link>
    </div>
  </article>
);

const colsClass = {
  2: "grid-cols-2",
  3: "grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
};

const Results = ({ products, view, cols, promo }) => {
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
        className="flex snap-x gap-6 overflow-x-auto pb-6"
      >
        {products.map((product) => (
          <div key={product.id} className="w-[250px] shrink-0 snap-start lg:w-[330px]">
            <Card product={product} />
          </div>
        ))}
      </div>
    );
  }
  if (view === "masonry") {
    return (
      <div className="gap-6 columns-2 lg:columns-3">
        {products.map((product, index) => (
          <div
            key={product.id}
            className={`mb-6 break-inside-avoid ${index % 3 === 1 ? "lg:pt-14" : ""}`}
          >
            <Card product={product} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={`grid gap-3.5 md:gap-6 ${colsClass[cols]}`}>
      {products.map((product, index) => (
        <div key={product.id} className="contents">
          {promo && index === 3 && (
            <Link
              to="/collection"
              className="col-span-full bg-[#f1ece6] px-8 py-12 text-center text-head"
            >
              <span className="block head_26_medium">
                Browse the full collections
              </span>
              <span className="mt-3 inline-block border-b-2 border-head texts_14_medium">
                VIEW COLLECTIONS
              </span>
            </Link>
          )}
          <Card product={product} />
        </div>
      ))}
    </div>
  );
};

const ShopVariantView = ({ config }) => {
  useShopQueryFilters();
  const { data: allProducts = [], isLoading, isError } = useAllProduct();
  const products = useFilteredProducts(allProducts);
  const sort = useShortItem((state) => state.shortItem);
  const setSort = useShortItem((state) => state.setShortItem);
  const [cols, setCols] = useState(config.cols || 4);
  const [filtersOpen, setFiltersOpen] = useState(Boolean(config.startOpen));
  const [page, setPage] = useState(1);
  const drawerRef = useRef(null);

  const isSide = config.filters === "left" || config.filters === "right";
  const isDrawer = config.filters === "drawer";
  const paged = config.load === "pages";
  const pageCount = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  // Filtering can shrink the list below the page being viewed
  const currentPage = Math.min(page, pageCount);
  const visible = paged
    ? products.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    : products.slice(0, currentPage * PAGE_SIZE);

  // <dialog> supplies the focus trap, Escape key and backdrop
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    if (filtersOpen && !drawer.open) drawer.showModal();
    if (!filtersOpen && drawer.open) drawer.close();
  }, [filtersOpen]);

  const facets = <ShopFacets products={allProducts} />;

  return (
    <div className="mt-[72px] pb-20 lg:mt-[85px]">
      <Header type={config.header} />
      {config.header === "none" && <h1 className="sr-only">Shop</h1>}
      <Container className="pt-8">
        <div
          className={
            isSide
              ? `grid gap-10 lg:gap-12 ${config.filters === "left" ? "lg:grid-cols-[250px_1fr]" : "lg:grid-cols-[1fr_250px]"}`
              : ""
          }
        >
          {isSide && (
            <aside
              className={`${config.filters === "right" ? "lg:order-2" : ""} ${filtersOpen ? "" : "max-lg:hidden"}`}
            >
              {facets}
            </aside>
          )}
          <div className="min-w-0">
            {config.slider && allProducts.length > 0 && (
              <Slider products={allProducts} />
            )}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-7">
              <p className="texts_14_medium text-head">
                <Link to="/">HOME</Link> / SHOP
              </p>
              <div className="flex items-center gap-5">
                <label className="texts_14_medium text-head">
                  <span className="sr-only">Sort products</span>
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="cursor-pointer bg-transparent uppercase"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                {!config.view && (
                  <div className="hidden items-center gap-3 md:flex">
                    <span className="texts_14_medium text-head">VIEW</span>
                    {[2, 3, 4].map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={cols === option}
                        aria-label={`${option} columns`}
                        onClick={() => setCols(option)}
                        className={`cursor-pointer texts_14_medium ${cols === option ? "border-b-2 border-head text-head" : "text-second"}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen((open) => !open)}
                  className={`cursor-pointer texts_14_medium text-head ${isSide ? "lg:hidden" : ""}`}
                >
                  FILTER
                </button>
              </div>
            </div>

            {config.filters === "collapse" && filtersOpen && (
              <div className="mb-8 border-y border-footer py-7">
                <ShopFacets
                  products={allProducts}
                  className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4"
                />
              </div>
            )}

            {isLoading && (
              <div className={`grid gap-6 ${colsClass[4]}`}>
                {Array.from({ length: 8 }, (_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            )}
            {isError && (
              <p className="py-16 text-center texts_16_regular text-second">
                Products could not be loaded. Please try again.
              </p>
            )}
            {!isLoading && !isError && products.length === 0 && (
              <p className="py-16 text-center texts_16_regular text-second">
                No products match these filters.
              </p>
            )}
            <Results
              products={visible}
              view={config.view}
              cols={cols}
              promo={config.promo}
            />

            {paged && pageCount > 1 && (
              <nav
                aria-label="Pages"
                className="flex justify-center gap-3 pt-10"
              >
                {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                  (number) => (
                    <button
                      key={number}
                      type="button"
                      aria-current={number === currentPage ? "page" : undefined}
                      onClick={() => setPage(number)}
                      className={`h-10 w-10 cursor-pointer border texts_14_medium ${number === currentPage ? "border-head bg-head text-white" : "border-footer text-head"}`}
                    >
                      {number}
                    </button>
                  ),
                )}
              </nav>
            )}
            {!paged && products.length > 0 && (
              <div className="pt-10 text-center">
                <p className="pb-4 texts_14_medium text-head">
                  SHOWING {visible.length} OF {products.length}
                </p>
                {visible.length < products.length && (
                  <button
                    type="button"
                    onClick={() => setPage(currentPage + 1)}
                    className="cursor-pointer border-b-2 border-head texts_14_medium text-head"
                  >
                    SHOW MORE
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </Container>

      {isDrawer && (
        <dialog
          ref={drawerRef}
          aria-label="Filters"
          onClose={() => setFiltersOpen(false)}
          onClick={(event) => {
            if (event.target === drawerRef.current) setFiltersOpen(false);
          }}
          className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[340px] max-w-full overflow-y-auto bg-white backdrop:bg-black/40"
        >
          <div className="p-7">
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="mb-5 cursor-pointer texts_14_medium text-head"
            >
              CLOSE
            </button>
            {facets}
          </div>
        </dialog>
      )}
    </div>
  );
};

export default ShopVariantView;
