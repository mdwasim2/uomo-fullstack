"use client";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IoSearchOutline } from "react-icons/io5";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import Images from "@/component/common/Images";
import Container from "@/component/common/Container";
import useSearchingItems from "@/store/searchingItems";
import { formatBDT } from "@/lib/money";

export const productPath = (product) =>
  `/shop-single/${product?.slug || product?.id}`;
export const categoryPath = (category) =>
  `/shop?category=${encodeURIComponent(category?.title || "")}`;

const Eyebrow = ({ children }) =>
  children ? (
    <p className="flex items-center gap-3 texts_14_medium uppercase text-[var(--accent)]">
      <span className="h-0.5 w-10 bg-[var(--accent)]" />
      {children}
    </p>
  ) : null;

const ShopLink = ({ to = "/shop", children = "DISCOVER MORE", light }) => (
  <Link
    to={to}
    className={`inline-block border-b-2 pb-1 texts_14_medium uppercase ${light ? "border-white text-white" : "border-current"}`}
  >
    {children}
  </Link>
);

const titleClass =
  "py-4 text-[38px] font-bold leading-[1.05] sm:text-[54px] lg:text-[74px]";

const Split = ({ hero, products, boxed }) => (
  <div className={boxed ? "mx-auto max-w-[1410px] px-[15px] pt-6" : ""}>
    <Swiper
      modules={[Autoplay, Pagination]}
      pagination={{ clickable: true }}
      autoplay={{ delay: 5000, pauseOnMouseEnter: true }}
      className={`bg-[var(--tint)] ${boxed ? "rounded-lg" : ""} ${hero.dark ? "text-white" : "text-head"}`}
    >
      {products.slice(0, 3).map((product, index) => (
        <SwiperSlide key={product.id}>
          <div
            className={`mx-auto grid max-w-[1410px] items-center gap-6 px-6 sm:grid-cols-2 lg:px-16 ${hero.reverse ? "sm:[&>*:first-child]:order-2" : ""}`}
          >
            <div className="py-10">
              <Eyebrow>{hero.eyebrow}</Eyebrow>
              <h1 className={titleClass}>{hero.title}</h1>
              <p className="mb-6 max-w-[420px] texts_16_regular opacity-80">
                {hero.text || product.title}
              </p>
              <ShopLink to={productPath(product)}>SHOP THIS PIECE</ShopLink>
            </div>
            <div className="h-[340px] overflow-hidden sm:h-[460px] lg:h-[620px]">
              <Images
                imgSrc={product.thumbnail}
                imgAlt={product.title}
                priority={index === 0}
                sizes="(min-width: 640px) 50vw, 100vw"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  </div>
);

const Full = ({ hero, images }) => (
  <div className="relative h-[70vh] min-h-[420px] overflow-hidden bg-[var(--tint)]">
    <Images
      imgSrc={images[0]}
      priority
      sizes="100vw"
      className="absolute inset-0 h-full w-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 px-6 pb-14 text-center text-white">
      <p className="texts_14_medium uppercase">{hero.eyebrow}</p>
      <h1 className={titleClass}>{hero.title}</h1>
      <ShopLink light />
    </div>
  </div>
);

const Editorial = ({ hero, products }) => (
  <div className="bg-[var(--tint)] py-12 lg:py-20">
    <Container className="grid items-center gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <Eyebrow>{hero.eyebrow}</Eyebrow>
        <h1 className={titleClass}>{hero.title}</h1>
        <ShopLink />
      </div>
      <div className="grid grid-cols-5 items-end gap-4 lg:col-span-7">
        {products.slice(0, 2).map((product, index) => (
          <Link
            key={product.id}
            to={productPath(product)}
            className={index === 0 ? "col-span-3" : "col-span-2"}
          >
            <Images
              imgSrc={product.thumbnail}
              imgAlt={product.title}
              priority={index === 0}
              sizes="(min-width: 1024px) 35vw, 60vw"
              className="aspect-[3/4] w-full object-cover"
            />
            <p className="truncate pt-3 texts_14_regular text-head">
              {product.title}
            </p>
          </Link>
        ))}
      </div>
    </Container>
  </div>
);

const Mosaic = ({ hero, products, categories }) => {
  const tiles = [
    ...categories.map((item) => ({
      key: item._id,
      to: categoryPath(item),
      image: item.image,
      label: item.title,
    })),
    ...products.map((item) => ({
      key: item.id,
      to: productPath(item),
      image: item.thumbnail,
      label: item.title,
    })),
  ].slice(0, 3);

  return (
    <Container className="grid gap-4 pt-6 md:h-[640px] md:grid-cols-4 md:grid-rows-2">
      {tiles.map((tile, index) => (
        <Link
          key={tile.key}
          to={tile.to}
          className={`group relative min-h-[240px] overflow-hidden bg-[var(--tint)] ${index === 0 ? "md:col-span-2 md:row-span-2" : "md:col-span-2"}`}
        >
          <Images
            imgSrc={tile.image}
            imgAlt={tile.label}
            priority={index === 0}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
          <span className="absolute bottom-0 left-0 max-w-full bg-white px-6 py-4 text-head">
            {index === 0 ? (
              <h1 className="head_35_bold">{hero.title}</h1>
            ) : (
              <span className="texts_18_medium">{tile.label}</span>
            )}
          </span>
        </Link>
      ))}
    </Container>
  );
};

const Panels = ({ hero, products, categories }) => {
  const panels =
    hero.source === "products" || categories.length === 0
      ? products.map((item) => ({
          key: item.id,
          to: productPath(item),
          image: item.thumbnail,
          label: item.title,
        }))
      : categories.map((item) => ({
          key: item._id,
          to: categoryPath(item),
          image: item.image,
          label: item.title,
        }));

  return (
    <div className="flex h-auto flex-col md:h-[calc(100vh-85px)] md:min-h-[520px] md:flex-row">
      <h1 className="sr-only">Shop the collections</h1>
      {panels.slice(0, 4).map((panel, index) => (
        <Link
          key={panel.key}
          to={panel.to}
          className="group relative h-[300px] flex-1 overflow-hidden transition-[flex-grow] duration-500 md:h-full md:hover:grow-[1.6] md:focus-visible:grow-[1.6]"
        >
          <Images
            imgSrc={panel.image}
            imgAlt=""
            priority={index === 0}
            sizes="(min-width: 768px) 40vw, 100vw"
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
          <span className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/10" />
          <span className="absolute inset-x-6 bottom-10 text-white">
            <span className="block pb-3 text-[28px] font-bold leading-tight lg:text-[36px]">
              {panel.label}
            </span>
            <span className="border-b-2 border-white pb-1 texts_14_medium">
              SHOP NOW
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
};

const Sidebar = ({ hero, products, categories, images }) => (
  <Container className="grid gap-5 pt-6 lg:grid-cols-[250px_1fr_280px]">
    <nav
      aria-label="Departments"
      className="border border-footer p-6 max-lg:order-2"
    >
      <p className="pb-3 texts_16_medium text-head">DEPARTMENTS</p>
      <ul>
        {categories.map((item) => (
          <li key={item._id} className="border-t border-footer">
            <Link
              to={categoryPath(item)}
              className="block py-3 texts_14_regular text-head hover:text-[var(--accent)]"
            >
              {item.title}
            </Link>
          </li>
        ))}
        <li className="border-t border-footer">
          <Link to="/shop" className="block py-3 texts_14_medium text-head">
            All products
          </Link>
        </li>
      </ul>
    </nav>
    <div className="relative min-h-[380px] overflow-hidden bg-[var(--tint)] lg:min-h-[500px]">
      <Images
        imgSrc={images[0]}
        priority
        sizes="(min-width: 1024px) 60vw, 100vw"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute bottom-0 left-0 bg-white p-6 text-head">
        <h1 className="head_35_bold pb-3">{hero.title}</h1>
        <ShopLink>SHOP ALL</ShopLink>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-1">
      {products.slice(0, 2).map((product) => (
        <Link
          key={product.id}
          to={productPath(product)}
          className="flex flex-col bg-[var(--tint)] p-4"
        >
          <Images
            imgSrc={product.thumbnail}
            imgAlt=""
            sizes="280px"
            className="h-[150px] w-full object-cover object-top"
          />
          <span className="truncate pt-3 texts_14_regular text-head">
            {product.title}
          </span>
          <span className="texts_14_medium text-[var(--accent)]">
            {formatBDT(product.price)}
          </span>
        </Link>
      ))}
    </div>
  </Container>
);

const Search = ({ hero, categories }) => {
  const [term, setTerm] = useState("");
  const setSearchingValue = useSearchingItems(
    (state) => state.setSearchingValue,
  );
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    setSearchingValue(term.trim());
    navigate("/shop");
  };

  return (
    <div className="bg-[var(--tint)] px-6 py-20 text-center text-head lg:py-32">
      <h1 className={titleClass}>{hero.title}</h1>
      <p className="pb-8 texts_16_regular text-second">
        {hero.text || "Try a product name, a brand or a category."}
      </p>
      <form
        onSubmit={handleSubmit}
        role="search"
        className="mx-auto flex max-w-[640px] border-2 border-[var(--accent)] bg-white"
      >
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          aria-label="Search products"
          placeholder="Search products"
          className="min-w-0 flex-1 px-5 py-4 texts_16_regular outline-none"
        />
        <button
          type="submit"
          aria-label="Search"
          className="cursor-pointer bg-[var(--accent)] px-6 text-white"
        >
          <IoSearchOutline size={22} />
        </button>
      </form>
      <div className="flex flex-wrap justify-center gap-6 pt-6">
        {categories.map((item) => (
          <Link
            key={item._id}
            to={categoryPath(item)}
            className="texts_14_medium underline underline-offset-4"
          >
            {item.title}
          </Link>
        ))}
      </div>
    </div>
  );
};

const Showcase = ({ hero, products }) => {
  const product = products[0];
  return (
    <div className="bg-[var(--tint)]">
      <Container
        className={`flex flex-col items-center gap-4 py-10 text-center text-head ${hero.full ? "lg:min-h-[calc(100vh-85px)] lg:justify-center" : ""}`}
      >
        <p className="texts_14_medium uppercase text-[var(--accent)]">
          {product.category}
        </p>
        <h1 className="max-w-[900px] text-[30px] font-bold leading-tight lg:text-[54px]">
          {product.title}
        </h1>
        <Images
          imgSrc={product.thumbnail}
          imgAlt={product.title}
          priority
          sizes="(min-width: 1024px) 500px, 90vw"
          className="h-[380px] w-auto max-w-full object-contain lg:h-[500px]"
        />
        <div className="flex items-center gap-6">
          <span className="head_26_medium">{formatBDT(product.price)}</span>
          <Link
            to={productPath(product)}
            className="bg-[var(--accent)] px-10 py-4 texts_14_medium text-white"
          >
            VIEW PRODUCT
          </Link>
        </div>
      </Container>
    </div>
  );
};

const heroes = {
  split: Split,
  boxed: (props) => <Split {...props} boxed />,
  full: Full,
  editorial: Editorial,
  mosaic: Mosaic,
  panels: Panels,
  sidebar: Sidebar,
  search: Search,
  showcase: Showcase,
};

const Hero = (props) => {
  const Component = heroes[props.hero.type];
  const needsProducts = !["full", "sidebar", "search"].includes(
    props.hero.type,
  );
  // Nothing published yet: the search hero works with an empty catalogue
  if (needsProducts && props.products.length === 0) {
    return <Search {...props} hero={{ title: props.hero.title || "Uomo" }} />;
  }
  return <Component {...props} />;
};

export default Hero;
