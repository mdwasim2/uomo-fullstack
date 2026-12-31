"use client";

import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import { useState } from "react";
import { FiPause, FiPlay } from "react-icons/fi";
import { A11y, Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import Images from "@/component/common/Images";
import SocialLinks from "@/component/common/SocialLinks";
import UnderlineLink from "./UnderlineLink";

const ALIGN = {
  left: "items-start text-left",
  center: "items-center text-center",
  right: "items-end text-right",
};

const Slide = ({ slide, alts, isFirst, isActive }) => {
  const isLight = slide.textColor === "light";
  const color = isLight ? "text-white" : "text-head";
  const accent = isLight ? "text-white" : "text-second-red";
  const TitleTag = isFirst ? "h1" : "h2";
  // The first slide is what people wait for, so it never fades in
  const enter =
    isActive && !isFirst
      ? "animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both"
      : "";

  return (
    <div className="relative aspect-[4/5] max-h-[560px] w-full overflow-hidden bg-slide sm:aspect-[1920/750] sm:max-h-none">
      <Images
        imgSrc={slide.image}
        imgAlt={alts[slide.image]}
        priority={isFirst}
        sizes="100vw"
        // The original artwork has a white frame drawn into it; scale it away
        className="h-full w-full scale-[1.03] object-cover"
      />
      {slide.overlayImage && (
        <Images
          imgSrc={slide.overlayImage}
          imgAlt={alts[slide.overlayImage]}
          priority={isFirst}
          sizes="(min-width: 640px) 25vw, 60vw"
          className="absolute bottom-0 right-0 h-[62%] w-auto sm:right-[21%] sm:h-[93%]"
        />
      )}
      <div className="absolute inset-0 flex items-start pt-10 sm:items-center sm:pt-0">
        <div
          className={`mx-auto flex w-full max-w-[1410px] flex-col px-6 lg:px-[15px] ${ALIGN[slide.align] || ALIGN.left} ${enter}`}
        >
          {slide.eyebrow && (
            <p
              className={`flex items-center gap-3 texts_14_medium uppercase ${accent}`}
            >
              <span className="h-0.5 w-10 bg-current" />
              {slide.eyebrow}
            </p>
          )}
          {(slide.title || slide.subtitle) && (
            <TitleTag
              className={`max-w-[900px] pb-3 pt-1 text-[clamp(32px,4.4vw,70px)] uppercase leading-[1.18] ${color}`}
            >
              {slide.title && (
                <span className="block font-normal">{slide.title}</span>
              )}
              {slide.subtitle && (
                <span className="block font-bold">{slide.subtitle}</span>
              )}
            </TitleTag>
          )}
          {slide.buttonLabel && (
            <UnderlineLink to={slide.buttonUrl} light={isLight}>
              {slide.buttonLabel}
            </UnderlineLink>
          )}
        </div>
      </div>
    </div>
  );
};

const Hero = ({ settings, alts, isFirst }) => {
  const slides = (settings.slides || []).filter(
    (slide) => slide.image || slide.title,
  );
  const [swiper, setSwiper] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  if (!slides.length) return null;

  const seconds = Number(settings.autoplaySeconds) || 0;
  const rotates = slides.length > 1 && seconds > 0;

  return (
    <section
      aria-label="Highlights"
      className={isFirst ? "lg:pt-2.5" : "mt-12 lg:mt-24"}
    >
      <div className="relative lg:mx-15">
        <div className="mx-auto max-w-[1800px] lg:border lg:border-footer lg:p-2.5">
          <div className="relative">
            <Swiper
              className="uomo_dots uomo_dots_hero"
              modules={[A11y, Autoplay, EffectFade, Pagination]}
              onSwiper={setSwiper}
              effect="fade"
              fadeEffect={{ crossFade: true }}
              loop={slides.length > 1}
              pagination={slides.length > 1 ? { clickable: true } : false}
              autoplay={
                rotates
                  ? { delay: seconds * 1000, pauseOnMouseEnter: true }
                  : false
              }
            >
              {slides.map((slide, index) => (
                <SwiperSlide key={slide.image + slide.title}>
                  {({ isActive }) => (
                    <Slide
                      slide={slide}
                      alts={alts}
                      isFirst={isFirst && index === 0}
                      isActive={isActive}
                    />
                  )}
                </SwiperSlide>
              ))}
            </Swiper>
            {rotates && (
              <button
                type="button"
                aria-label={isPaused ? "Play slides" : "Pause slides"}
                onClick={() => {
                  if (isPaused) swiper?.autoplay.start();
                  else swiper?.autoplay.stop();
                  setIsPaused(!isPaused);
                }}
                className="absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center bg-white text-head hover:text-red"
              >
                {isPaused ? <FiPlay size={16} /> : <FiPause size={16} />}
              </button>
            )}
          </div>
        </div>
        <SocialLinks
          className="absolute left-[-50px] top-1/2 hidden -translate-y-1/2 flex-col items-center lg:flex"
          label={
            <p className="rotate-180 pb-3 uppercase texts_14_medium text-second [writing-mode:vertical-rl]">
              Follow us
            </p>
          }
        />
      </div>
    </section>
  );
};

export default Hero;
