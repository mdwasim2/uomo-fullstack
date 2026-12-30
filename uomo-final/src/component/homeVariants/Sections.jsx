"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { getRecentReviewsApi, subscribeNewsletterApi } from "@/api/apiInstans";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import Product from "@/component/common/Product";
import Countdown from "@/component/layouts/home/Countdown";
import Support from "@/component/layouts/home/Support";
import Stars from "@/component/reviews/Stars";
import { formatBDT } from "@/lib/money";
import { categoryPath, productPath } from "./Heroes";

const Section = ({ title, children, className = "", dark, tint }) => (
  <section
    className={`py-10 lg:py-14 ${dark ? "bg-[#1b1b1b] text-white [&_.text-head]:text-white" : "text-head"} ${tint ? "bg-[var(--tint)]" : ""} ${className}`}
  >
    <Container>
      {title && (
        <h2 className="head_35_bold pb-6 text-center uppercase lg:pb-9">
          {title}
        </h2>
      )}
      {children}
    </Container>
  </section>
);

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

const pickProducts = (data, source) => {
  if (source === "top") {
    // Best sellers first, then the rest so a new store still fills the row
    return [...new Set([...data.topProducts, ...data.products])];
  }
  if (source === "limited" && data.limitedProducts.length) {
    return data.limitedProducts;
  }
  if (source === "cheap") {
    return [...data.products].sort((a, b) => a.price - b.price);
  }
  return data.products;
};

const Carousel = ({ data, title, source, dark }) => {
  const products = pickProducts(data, source).slice(0, 12);
  if (!products.length) return null;
  return (
    <Section title={title} dark={dark}>
      <Swiper
        modules={[Navigation]}
        navigation
        slidesPerView={2}
        spaceBetween={14}
        breakpoints={{
          768: { slidesPerView: 3, spaceBetween: 24 },
          1024: { slidesPerView: 4, spaceBetween: 30 },
        }}
        className="[--swiper-navigation-color:var(--accent)] [--swiper-navigation-size:26px]"
      >
        {products.map((product) => (
          <SwiperSlide key={product.id} className="pb-5">
            <Card product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </Section>
  );
};

const gridCols = {
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
};

const Grid = ({ data, title, cols, source }) => {
  const products = pickProducts(data, source).slice(0, cols * 2);
  if (!products.length) return null;
  return (
    <Section title={title}>
      <div
        className={`grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-7.5 ${gridCols[cols]}`}
      >
        {products.map((product) => (
          <Card key={product.id} product={product} />
        ))}
      </div>
      <div className="pt-8 text-center">
        <Link
          to="/shop"
          className="border-b-2 border-head pb-1 texts_14_medium"
        >
          SEE ALL PRODUCTS
        </Link>
      </div>
    </Section>
  );
};

const categoryShapes = {
  circle: "aspect-square rounded-full",
  tile: "aspect-[3/4]",
  card: "aspect-[4/3]",
};

const Categories = ({ data, title, shape, tint }) => {
  if (!data.categories.length) return null;
  return (
    <Section title={title} tint={tint}>
      <div className="flex flex-wrap justify-center gap-5 lg:gap-8">
        {data.categories.slice(0, 6).map((item) => (
          <Link
            key={item._id}
            to={categoryPath(item)}
            className={`group text-center ${shape === "circle" ? "w-[130px] lg:w-[190px]" : "w-[calc(50%-10px)] lg:w-[300px]"} ${shape === "card" ? "border border-footer p-4" : ""}`}
          >
            <span
              className={`block overflow-hidden bg-[var(--tint)] ${categoryShapes[shape]}`}
            >
              <Images
                imgSrc={item.image}
                imgAlt=""
                sizes="300px"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </span>
            <span className="block pt-4 texts_16_medium">{item.title}</span>
          </Link>
        ))}
      </div>
    </Section>
  );
};

const Tile = ({ to, image, label, note, className = "" }) => (
  <Link
    to={to}
    className={`group relative block overflow-hidden bg-[var(--tint)] ${className}`}
  >
    <Images
      imgSrc={image}
      imgAlt=""
      sizes="(min-width: 768px) 50vw, 100vw"
      className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
    />
    <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
    <span className="absolute inset-x-6 bottom-6 text-white">
      {note && <span className="block texts_14_regular">{note}</span>}
      <span className="line-clamp-2 head_26_medium">{label}</span>
      <span className="mt-2 inline-block border-b-2 border-white texts_14_medium">
        SHOP NOW
      </span>
    </span>
  </Link>
);

// Categories first, then products, so tiles still fill with a small catalogue
const buildTiles = ({ categories, products }) => [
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
    note: formatBDT(item.price),
  })),
];

const Banners = ({ data, count, tall }) => {
  const tiles = buildTiles(data).slice(0, count);
  if (!tiles.length) return null;
  return (
    <Section>
      <div
        className={`grid gap-5 ${count === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}
      >
        {tiles.map(({ key, ...tile }) => (
          <Tile
            key={key}
            {...tile}
            className={tall ? "h-[420px] lg:h-[600px]" : "h-[280px] lg:h-[360px]"}
          />
        ))}
      </div>
    </Section>
  );
};

const Masonry = ({ data, title }) => {
  const tiles = buildTiles(data).slice(0, 9);
  const heights = ["h-[420px]", "h-[300px]", "h-[360px]"];
  return (
    <Section title={title}>
      <div className="gap-5 sm:columns-2 lg:columns-3">
        {tiles.map(({ key, ...tile }, index) => (
          <Tile
            key={key}
            {...tile}
            className={`mb-5 break-inside-avoid ${heights[index % 3]}`}
          />
        ))}
      </div>
    </Section>
  );
};

const MosaicCategories = ({ data }) => {
  const tiles = buildTiles(data).slice(0, 5);
  const spans = [
    "md:col-span-2 md:row-span-2",
    "md:col-span-2",
    "",
    "",
    "md:col-span-4",
  ];
  return (
    <Section>
      <div className="grid auto-rows-[260px] gap-5 md:grid-cols-4">
        {tiles.map(({ key, ...tile }, index) => (
          <Tile key={key} {...tile} className={spans[index]} />
        ))}
      </div>
    </Section>
  );
};

const ImageBanner = ({ data, title, dark, link = "/shop", linkText }) => {
  const image = data.images[1] || data.images[0];
  return (
    <section className="relative my-10 flex h-[360px] items-center justify-center overflow-hidden bg-[var(--tint)] lg:h-[520px]">
      <Images
        imgSrc={image}
        imgAlt=""
        sizes="100vw"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <span
        className={`absolute inset-0 ${dark ? "bg-black/50" : "bg-white/60"}`}
      />
      <div
        className={`relative px-6 text-center ${dark ? "text-white" : "text-head"}`}
      >
        <h2 className="pb-5 text-[36px] font-bold leading-tight lg:text-[64px]">
          {title}
        </h2>
        <Link to={link} className="border-b-2 border-current texts_14_medium">
          {linkText || "SHOP NOW"}
        </Link>
      </div>
    </section>
  );
};

const GridBanner = ({ data, title, reverse }) => {
  const [tile] = buildTiles(data);
  const products = data.products.slice(0, 4);
  if (!tile) return null;
  return (
    <Section title={title}>
      <div className="grid gap-5 lg:grid-cols-2">
        <Tile
          to={tile.to}
          image={tile.image}
          label={tile.label}
          className={`min-h-[360px] ${reverse ? "lg:order-2" : ""}`}
        />
        <div className="grid grid-cols-2 gap-5">
          {products.map((product) => (
            <Card key={product.id} product={product} />
          ))}
        </div>
      </div>
    </Section>
  );
};

const Lookbook = ({ data }) => {
  const products = data.products.slice(0, 3);
  const [active, setActive] = useState(0);
  const current = products[active];
  if (!current) return null;
  return (
    <Section title="Shop the Look">
      <div className="grid items-center gap-8 bg-[var(--tint)] lg:grid-cols-2">
        <Link
          to={productPath(current)}
          className="block h-[420px] overflow-hidden lg:h-[620px]"
        >
          <Images
            imgSrc={current.thumbnail}
            imgAlt={current.title}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-full w-full object-cover object-top"
          />
        </Link>
        <ul className="px-6 pb-8 lg:pr-12 lg:pb-0">
          {products.map((product, index) => (
            <li key={product.id} className="border-b border-head/15">
              <button
                type="button"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                className={`flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-opacity ${index === active ? "" : "opacity-50 hover:opacity-100"}`}
              >
                <span className="texts_18_medium">{product.title}</span>
                <span className="shrink-0 texts_16_medium text-[var(--accent)]">
                  {formatBDT(product.price)}
                </span>
              </button>
            </li>
          ))}
          <li className="pt-6">
            <Link
              to={productPath(current)}
              className="inline-block bg-head px-8 py-4 texts_14_medium text-white"
            >
              VIEW PRODUCT
            </Link>
          </li>
        </ul>
      </div>
    </Section>
  );
};

const BlogStrip = ({ data }) => {
  if (!data.journals.length) return null;
  return (
    <Section title="From the Journal">
      <div className="grid gap-7.5 md:grid-cols-3">
        {data.journals.slice(0, 3).map((item) => (
          <Link key={item._id} to={`/journal/${item.slug}`} className="group">
            <span className="block aspect-[4/3] overflow-hidden bg-[var(--tint)]">
              <Images
                imgSrc={item.coverImage}
                imgAlt=""
                sizes="(min-width: 768px) 33vw, 100vw"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </span>
            <span className="block pt-4 texts_14_regular text-second">
              {item.category}
            </span>
            <span className="block texts_18_medium">{item.title}</span>
          </Link>
        ))}
      </div>
    </Section>
  );
};

const Brands = ({ data }) => {
  if (!data.partners.length) return null;
  return (
    <Section title="Brands">
      <div className="flex flex-wrap items-center justify-center gap-10">
        {data.partners.map((item) => (
          <Images
            key={item._id}
            imgSrc={item.logoUrl}
            imgAlt={item.name}
            sizes="140px"
            className="h-14 w-auto max-w-[140px] object-contain"
          />
        ))}
      </div>
    </Section>
  );
};

const Gallery = ({ data }) => {
  const products = data.products.slice(0, 6);
  if (!products.length) return null;
  return (
    <Section title="#UomoStyle">
      <div className="grid grid-cols-3 gap-2 lg:grid-cols-6">
        {products.map((product) => (
          <Link
            key={product.id}
            to={productPath(product)}
            aria-label={product.title}
            className="aspect-square overflow-hidden bg-[var(--tint)]"
          >
            <Images
              imgSrc={product.images[1] || product.thumbnail}
              imgAlt=""
              sizes="(min-width: 1024px) 16vw, 33vw"
              className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-110"
            />
          </Link>
        ))}
      </div>
    </Section>
  );
};

const services = [
  ["Fast delivery", "Inside and outside Dhaka"],
  ["Customer support", "We are here to help"],
  ["Easy returns", "See our terms for details"],
];

const Services = ({ strip }) =>
  strip ? (
    <div className="bg-[var(--tint)] text-head">
      <Container className="grid gap-4 py-6 text-center sm:grid-cols-3">
        {services.map(([title, text]) => (
          <p key={title}>
            <span className="block texts_16_medium">{title}</span>
            <span className="texts_14_regular text-second">{text}</span>
          </p>
        ))}
      </Container>
    </div>
  ) : (
    <Support />
  );

export const NewsletterForm = ({ source }) => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ state: "idle", message: "" });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ state: "sending", message: "" });
    try {
      const result = await subscribeNewsletterApi({
        email: email.trim(),
        source,
      });
      setEmail("");
      setStatus({
        state: "done",
        message: result?.message || "Thanks for subscribing.",
      });
    } catch (error) {
      setStatus({
        state: "error",
        message:
          error?.response?.data?.message ||
          "Could not subscribe you. Please try again.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-[520px]">
      <div className="flex border-2 border-head bg-white">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-label="Email address"
          placeholder="Your email address"
          className="min-w-0 flex-1 px-4 py-4 texts_14_regular text-head outline-none"
        />
        <button
          type="submit"
          disabled={status.state === "sending"}
          className="cursor-pointer px-6 texts_14_medium text-head disabled:opacity-50"
        >
          JOIN
        </button>
      </div>
      <p
        role="status"
        className={`min-h-6 pt-2 texts_14_regular ${status.state === "error" ? "text-red" : ""}`}
      >
        {status.message}
      </p>
    </form>
  );
};

const Newsletter = () => (
  <Section title="Stay in the Loop" tint>
    <p className="pb-6 text-center texts_16_regular text-second">
      New arrivals and offers, sent to your inbox.
    </p>
    <NewsletterForm source="home-section" />
  </Section>
);

// Real reviews only; the section stays hidden until customers have left some
const Reviews = () => {
  const { data = [] } = useQuery({
    queryKey: ["recent-reviews"],
    queryFn: getRecentReviewsApi,
    retry: false,
  });
  if (!data.length) return null;
  return (
    <Section title="What Customers Say" tint>
      <div className="grid gap-6 md:grid-cols-3">
        {data.slice(0, 3).map((review) => (
          <figure key={review._id} className="bg-white p-7">
            <Stars value={review.rating} />
            <blockquote className="line-clamp-5 py-4 texts_16_regular">
              {review.comment}
            </blockquote>
            <figcaption className="texts_14_medium">
              {review.reviewerName}
              {review.product && (
                <Link
                  to={productPath(review.product)}
                  className="block texts_14_regular text-second underline"
                >
                  {review.product.name}
                </Link>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
};

const ByCategory = ({ data }) =>
  data.categories.slice(0, 3).map((category) => {
    const products = data.products.filter(
      (item) => item.category?.toLowerCase() === category.title?.toLowerCase(),
    );
    return products.length ? (
      <Carousel
        key={category._id}
        title={category.title}
        data={{ ...data, products }}
      />
    ) : null;
  });

const ProductStory = ({ data }) => {
  const [product] = data.products;
  if (!product) return null;
  return (
    <Section>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Images
          imgSrc={product.images[1] || product.thumbnail}
          imgAlt={product.title}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="max-h-[640px] w-full object-cover object-top"
        />
        <div>
          <h2 className="head_35_bold pb-5">The details</h2>
          <dl className="divide-y divide-footer texts_16_regular">
            {[
              ["Brand", product.brand],
              ["Category", product.category],
              ["Price", formatBDT(product.price)],
              [
                "Availability",
                product.stock > 0 ? "In stock" : "Out of stock",
              ],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="flex justify-between py-4">
                  <dt className="text-second">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
        </div>
      </div>
    </Section>
  );
};

const Deal = ({ data }) => <Countdown initialData={data.springCollections} />;

const sections = {
  carousel: Carousel,
  grid: Grid,
  categories: Categories,
  banners: Banners,
  masonry: Masonry,
  mosaicCategories: MosaicCategories,
  imageBanner: ImageBanner,
  gridBanner: GridBanner,
  lookbook: Lookbook,
  blog: BlogStrip,
  brands: Brands,
  gallery: Gallery,
  services: Services,
  newsletter: Newsletter,
  reviews: Reviews,
  byCategory: ByCategory,
  productStory: ProductStory,
  deal: Deal,
};

const SectionRenderer = ({ type, ...props }) => {
  const Component = sections[type];
  return <Component {...props} />;
};

export default SectionRenderer;
