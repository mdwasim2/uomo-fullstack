"use client";

import Container from "@/component/common/Container";
import Product from "@/component/common/Product";
import useAllLimitedEditions from "@/coustomHook/useAllLimitedEditions";
import allIcons from "@/helper/iconProvider";
import { useMemo } from "react";
import "swiper/css";
import "swiper/css/pagination";
import { A11y, Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

const normalizeProduct = (product) => ({
  ...product,
  id: product?._id || product?.id,
  title: product?.name || product?.title || "",
  thumbnail: product?.images?.[0] || product?.image || "",
  catagory: product?.category?.name || product?.category || "",
});

const arrowClass =
  "absolute top-[38%] z-10 flex h-10 w-10 cursor-pointer items-center justify-center text-2xl text-second transition-colors hover:text-head [&.swiper-button-disabled]:cursor-default [&.swiper-button-disabled]:opacity-40 [&.swiper-button-lock]:hidden";

const LimitedEdition = ({
  initialLimitedEditions = [],
  fallbackProducts = [],
}) => {
  const { chevron } = allIcons;
  const { data } = useAllLimitedEditions({
    initialData: initialLimitedEditions,
  });

  const slides = useMemo(() => {
    const limited = (Array.isArray(data) ? data : [])
      .map((item) => item?.product)
      .filter((product) => product?._id);
    return (limited.length ? limited : fallbackProducts)
      .slice(0, 12)
      .map(normalizeProduct);
  }, [data, fallbackProducts]);

  if (!slides.length) return null;

  return (
    <section className="mt-12 lg:mt-22">
      <Container>
        <h2 className="head_35_regular text-center font-medium! text-head">
          LIMITED <span className="font-bold">EDITION</span>
        </h2>
        <div className="relative mt-5 lg:mt-7">
          <button
            type="button"
            className={`limited-prev -left-3 xl:-left-14 ${arrowClass}`}
          >
            {chevron[0].icon}
          </button>
          <button
            type="button"
            className={`limited-next -right-3 xl:-right-14 ${arrowClass}`}
          >
            {chevron[1].icon}
          </button>
          <Swiper
            className="uomo_dots uomo_dots_below"
            modules={[A11y, Autoplay, Navigation, Pagination]}
            slidesPerView={2}
            spaceBetween={14}
            breakpoints={{
              768: { slidesPerView: 3, spaceBetween: 30 },
              1024: { slidesPerView: 4, spaceBetween: 30 },
            }}
            centerInsufficientSlides
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            navigation={{ prevEl: ".limited-prev", nextEl: ".limited-next" }}
          >
            {slides.map((item) => (
              <SwiperSlide key={item.id}>
                <Product
                  imgSrc={item.thumbnail}
                  imgAlt={item.title}
                  catagory={item.catagory}
                  itemName={item.title}
                  itemPrice={item.price}
                  id={item.id}
                  product={item}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </Container>
    </section>
  );
};

export default LimitedEdition;
