"use client";

import "swiper/css";
import "swiper/css/pagination";
import { useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { A11y, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import Product from "./Product";

const arrowClass =
  "absolute top-[36%] z-10 flex h-10 w-10 items-center justify-center bg-white text-head hover:text-red disabled:cursor-default disabled:text-second disabled:opacity-40 min-[1520px]:bg-transparent";

const ProductCarousel = ({ products }) => {
  const [swiper, setSwiper] = useState(null);
  const [edge, setEdge] = useState({ start: true, end: false, fits: false });
  const update = (instance) =>
    setEdge({
      start: instance.isBeginning,
      end: instance.isEnd,
      fits: instance.isLocked,
    });

  return (
    <div className="relative">
      {!edge.fits && (
        <>
          <button
            type="button"
            aria-label="Previous products"
            disabled={edge.start}
            onClick={() => swiper?.slidePrev()}
            className={`left-0 min-[1520px]:-left-14 ${arrowClass}`}
          >
            <FiChevronLeft size={24} />
          </button>
          <button
            type="button"
            aria-label="More products"
            disabled={edge.end}
            onClick={() => swiper?.slideNext()}
            className={`right-0 min-[1520px]:-right-14 ${arrowClass}`}
          >
            <FiChevronRight size={24} />
          </button>
        </>
      )}
      <Swiper
        className="uomo_dots uomo_dots_below"
        modules={[A11y, Pagination]}
        slidesPerView={2}
        spaceBetween={14}
        breakpoints={{
          768: { slidesPerView: 3, spaceBetween: 30 },
          1024: { slidesPerView: 4, spaceBetween: 30 },
        }}
        centerInsufficientSlides
        pagination={{ clickable: true, dynamicBullets: products.length > 12 }}
        onSwiper={setSwiper}
        onAfterInit={update}
        onSlideChange={update}
        onReachEnd={update}
        onFromEdge={update}
        onLock={update}
        onUnlock={update}
      >
        {products.map((product) => (
          <SwiperSlide key={product.id}>
            <Product product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default ProductCarousel;
