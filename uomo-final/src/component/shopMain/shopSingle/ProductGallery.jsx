"use client";

import { useEffect, useRef, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiMaximize2,
  FiX,
} from "react-icons/fi";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import Images from "@/component/common/Images";

const arrowClass =
  "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-head transition-colors duration-150 hover:bg-footer disabled:cursor-default disabled:bg-white disabled:opacity-40";

const Lightbox = ({ images, index, title, onChange, onClose }) => {
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const step = (offset) =>
    onChange((index + offset + images.length) % images.length);

  return (
    <dialog
      ref={ref}
      aria-label={`${title} images`}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") step(1);
        if (event.key === "ArrowLeft") step(-1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95"
    >
      <img
        src={images[index]}
        alt={`${title}, image ${index + 1} of ${images.length}`}
        className="h-full w-full object-contain p-4"
      />
      <button
        type="button"
        onClick={() => ref.current?.close()}
        aria-label="Close"
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-head hover:bg-footer"
      >
        <FiX size={20} />
      </button>
      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => step(-1)}
            className={`${arrowClass} left-4`}
          >
            <FiChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => step(1)}
            className={`${arrowClass} right-4`}
          >
            <FiChevronRight size={20} />
          </button>
        </>
      )}
    </dialog>
  );
};

const ZoomImage = ({ src, title, onZoom, eager, className = "" }) => (
  <button
    type="button"
    onClick={onZoom}
    aria-label={`Zoom ${title}`}
    className={`block w-full cursor-zoom-in overflow-hidden bg-secondbg ${className}`}
  >
    <Images
      imgSrc={src}
      imgAlt={title}
      priority={eager}
      sizes="(min-width: 1280px) 675px, 100vw"
      className="h-full w-full object-cover"
    />
  </button>
);

const Main = ({ images, title, mode, onZoom }) => {
  const [swiper, setSwiper] = useState(null);
  const [active, setActive] = useState(0);
  const showThumbs = mode !== "slider" && images.length > 1;
  const direction = {
    left: "flex-col-reverse xl:flex-row",
    right: "flex-col xl:flex-row",
    bottom: "flex-col",
    slider: "flex-col",
  }[mode];

  return (
    <div className={`flex gap-2.5 ${direction}`}>
      {showThumbs && mode === "left" && (
        <Thumbs {...{ images, title, active, swiper }} vertical />
      )}
      <div
        className={`relative w-full min-w-0 ${mode === "left" || mode === "right" ? "xl:flex-1" : ""}`}
      >
        <Swiper
          modules={[Pagination]}
          pagination={mode === "slider" ? { clickable: true } : false}
          onSwiper={setSwiper}
          onSlideChange={(instance) => setActive(instance.activeIndex)}
        >
          {images.map((src, index) => (
            <SwiperSlide key={src}>
              <ZoomImage
                src={src}
                title={title}
                eager={index === 0}
                onZoom={() => onZoom(index)}
                className="aspect-square [&>img]:object-top"
              />
            </SwiperSlide>
          ))}
        </Swiper>
        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              disabled={active === 0}
              onClick={() => swiper?.slidePrev()}
              className={`${arrowClass} left-3 xl:left-7`}
            >
              <FiChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next image"
              disabled={active === images.length - 1}
              onClick={() => swiper?.slideNext()}
              className={`${arrowClass} right-3 xl:right-7`}
            >
              <FiChevronRight size={20} />
            </button>
          </>
        )}
        <button
          type="button"
          aria-label={`Zoom ${title}`}
          data-tooltip="Zoom"
          onClick={() => onZoom(active)}
          className="absolute bottom-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-head transition-colors duration-300 hover:bg-footer xl:bottom-6 xl:right-6"
        >
          <FiMaximize2 size={16} />
        </button>
      </div>
      {showThumbs && mode !== "left" && (
        <Thumbs
          {...{ images, title, active, swiper }}
          vertical={mode === "right"}
        />
      )}
    </div>
  );
};

const Thumbs = ({ images, title, active, swiper, vertical }) => (
  <div
    className={`flex shrink-0 gap-2.5 overflow-x-auto ${vertical ? "xl:max-h-[675px] xl:flex-col xl:overflow-y-auto" : ""}`}
  >
    {images.map((src, index) => (
      <button
        key={src}
        type="button"
        aria-label={`Show image ${index + 1} of ${title}`}
        aria-current={index === active}
        onClick={() => swiper?.slideTo(index)}
        className={`h-[70px] w-[70px] shrink-0 bg-secondbg transition-opacity duration-300 xl:h-[104px] xl:w-[104px] ${index === active ? "opacity-100" : "opacity-50 hover:opacity-100"}`}
      >
        <Images
          imgSrc={src}
          sizes="104px"
          className="h-full w-full object-cover object-top"
        />
      </button>
    ))}
  </div>
);

const ProductGallery = ({ images = [], title = "Product", mode = "left" }) => {
  const [zoomed, setZoomed] = useState(null);

  // Repeated URLs would collide as React keys
  const list = [...new Set(images.filter(Boolean))];
  if (!list.length) {
    return <div className="aspect-square w-full bg-secondbg" />;
  }

  let content;
  if (mode === "wide" || mode === "carousel") {
    const wide = mode === "wide";
    content = (
      <Swiper
        modules={[Navigation, Pagination]}
        navigation
        pagination={{ clickable: true }}
        slidesPerView={1}
        spaceBetween={12}
        breakpoints={
          wide
            ? undefined
            : { 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
        }
        className="w-full [--swiper-navigation-color:var(--color-head)] [--swiper-pagination-color:var(--color-head)]"
      >
        {list.map((src, index) => (
          <SwiperSlide key={src}>
            <ZoomImage
              src={src}
              title={title}
              eager={index === 0}
              onZoom={() => setZoomed(index)}
              className={
                wide
                  ? "h-[440px] lg:h-[640px] [&>img]:object-contain"
                  : "aspect-[3/4]"
              }
            />
          </SwiperSlide>
        ))}
      </Swiper>
    );
  } else if (["grid", "stack", "mosaic"].includes(mode)) {
    content = (
      <div
        className={`grid w-full gap-3 xl:w-[700px] ${mode === "stack" ? "" : "grid-cols-2"}`}
      >
        {list.map((src, index) => (
          <ZoomImage
            key={src}
            src={src}
            title={title}
            eager={index === 0}
            onZoom={() => setZoomed(index)}
            className={mode === "mosaic" && index % 3 === 0 ? "col-span-2" : ""}
          />
        ))}
      </div>
    );
  } else {
    // Remount when a variant swaps the images, so the slider starts at the first
    content = (
      <Main
        key={list.join()}
        images={list}
        title={title}
        mode={mode}
        onZoom={setZoomed}
      />
    );
  }

  return (
    <>
      {content}
      {zoomed !== null && (
        <Lightbox
          images={list}
          index={zoomed}
          title={title}
          onChange={setZoomed}
          onClose={() => setZoomed(null)}
        />
      )}
    </>
  );
};

export default ProductGallery;
