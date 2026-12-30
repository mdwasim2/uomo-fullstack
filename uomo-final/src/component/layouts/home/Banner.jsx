"use client";

import bannerBg from "@/assets/images/bannerBg.png";
import bannerModel from "@/assets/images/bannerRightImg.png";
import Images from "@/component/common/Images";
import useAllBanners from "@/coustomHook/useAllBanners";
import {
  FaFacebookF,
  FaInstagram,
  FaPinterest,
  FaTwitter,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import { A11y, Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import UnderlineLink from "./UnderlineLink";

// Always shown first; banners added in the dashboard follow it
const LEAD_SLIDE = {
  _id: "lead-slide",
  bgImage: bannerBg,
  modelImage: bannerModel,
  title: "SUMMER SALE STYLISH",
  subtitle: "WOMENS",
};

const socialLinks = [
  { label: "Facebook", icon: <FaFacebookF size={15} /> },
  { label: "Twitter", icon: <FaTwitter size={15} /> },
  { label: "Instagram", icon: <FaInstagram size={15} /> },
  { label: "Pinterest", icon: <FaPinterest size={15} /> },
];

const Slide = ({ banner, isFirst, isActive }) => {
  const title = (banner?.title || "").trim();
  const subtitle = (banner?.subtitle || "").trim();
  const TitleTag = isFirst ? "h1" : "h2";
  const enter = isActive
    ? "animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both motion-reduce:animate-none"
    : "";

  return (
    <div className="relative aspect-[1920/750] w-full overflow-hidden bg-slide">
      <Images
        imgSrc={banner?.bgImage || bannerBg}
        imgAlt={title ? "" : "Promotional banner"}
        // The lead artwork has a white frame drawn into it; scale it out of view
        className={`block h-full w-full object-cover ${banner?.modelImage ? "scale-[1.03]" : ""}`}
        priority={isFirst}
        sizes="100vw"
      />
      {banner?.modelImage && (
        <Images
          imgSrc={banner.modelImage}
          priority={isFirst}
          sizes="25vw"
          className="absolute bottom-0 right-[21%] h-[93%] w-auto"
        />
      )}
      {title && subtitle && (
        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-[1410px] px-[15px]">
            <div className={`flex items-center gap-2 sm:gap-3 ${enter}`}>
              <span className="h-0.5 w-6 bg-second-red sm:w-10" />
              <p className="text-[10px] font-medium text-second-red sm:text-[14px]">
                NEW TREND
              </p>
            </div>
            <TitleTag
              className={`pb-1 text-[clamp(17px,4.4vw,70px)] leading-[1.18] text-head delay-150 sm:pb-3 ${enter}`}
            >
              <span className="block font-normal">{title}</span>
              <span className="block font-bold">{subtitle}</span>
            </TitleTag>
            <div className={`delay-300 ${enter}`}>
              <UnderlineLink to="/shop">Discover more</UnderlineLink>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Banner = ({ initialBanners }) => {
  const { data } = useAllBanners(initialBanners);
  const slides = [LEAD_SLIDE, ...(Array.isArray(data) ? data : [])];

  return (
    <section className="mt-[72px] lg:mt-[90px]">
      <div className="relative lg:mx-15">
        <div className="mx-auto max-w-[1800px] lg:border lg:border-footer lg:p-2.5">
          <Swiper
            className="uomo_dots uomo_dots_hero"
            modules={[A11y, Autoplay, EffectFade, Pagination]}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            slidesPerView={1}
            loop={slides.length > 1}
            pagination={{ clickable: true }}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
          >
            {slides.map((banner, index) => (
              <SwiperSlide key={banner?._id || index}>
                {({ isActive }) => (
                  <Slide
                    banner={banner}
                    isFirst={index === 0}
                    isActive={isActive}
                  />
                )}
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className="absolute -left-10 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-y-6.25 text-second lg:flex">
          {socialLinks.map(({ label, icon }) => (
            <Link key={label} to="#" aria-label={label} className="hover:text-head">
              {icon}
            </Link>
          ))}
          <p className="rotate-180 texts_14_medium [writing-mode:vertical-rl]">
            FOLLOW US
          </p>
        </div>
        <div className="absolute -right-10 bottom-0 hidden flex-col items-center gap-2.5 lg:flex">
          <p className="rotate-180 texts_14_medium text-head [writing-mode:vertical-rl]">
            SCROLL
          </p>
          <span className="h-7.5 w-0.5 bg-head" />
        </div>
      </div>
    </section>
  );
};

export default Banner;
