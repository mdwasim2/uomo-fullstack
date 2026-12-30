"use client";

import bannerBg from "@/assets/images/bannerBg.png";
import Button from "@/component/common/Button";
import Images from "@/component/common/Images";
import useAllBanners from "@/coustomHook/useAllBanners";
import { useMemo, useRef, useState } from "react";
import {
    FaFacebookF,
    FaInstagram,
    FaPinterest,
    FaTwitter,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import "swiper/css";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

const Banner = ({ initialBanners }) => {
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { data: bannersData, isLoading: bannersLoading } = useAllBanners(initialBanners);

  const sliderData = useMemo(() => {
    if (Array.isArray(bannersData) && bannersData.length > 0) {
      return bannersData;
    }

    return [
      {
        _id: "default-banner",
        bgImage: bannerBg,
        title: "SUMMER SALE STYLISH",
        subtitle: "WOMENS",
      },
    ];
  }, [bannersData]);

  if (bannersLoading) {
    return (
      <section className="mt-[72px] lg:mt-[90px] overflow-hidden">
        <div className="lg:mx-15 mx-0 relative">
          <div className="mx-auto max-w-[1800px] w-full overflow-hidden relative aspect-[1920/750] rounded-sm bg-slate-200">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent animate-[shimmer_1.8s_infinite]" />

            <div className="absolute left-4 sm:left-[30px] xl:left-8 bottom-[60px] sm:bottom-[80px] w-[55%] sm:w-[48%] lg:w-[45%] z-10">
              <div className="h-3 w-20 bg-slate-300 rounded mb-4 relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.8s_infinite]" />
              </div>
              <div className="h-10 sm:h-14 lg:h-16 w-10/12 bg-slate-300 rounded mb-3 relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.8s_infinite]" />
              </div>
              <div className="h-8 sm:h-10 lg:h-12 w-7/12 bg-slate-300 rounded mb-6 relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.8s_infinite]" />
              </div>
              <div className="h-10 w-36 bg-slate-300 rounded relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.8s_infinite]" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-[72px] lg:mt-[90px] overflow-hidden">
      <div className="lg:mx-15 mx-0 relative">
        <Swiper
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          modules={[Autoplay]}
          slidesPerView={1}
          loop={true}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
          }}
        >
          {sliderData.map((banner, idx) => (
            <SwiperSlide key={banner?._id || idx}>
              {(() => {
                const titleText = (banner?.title || "").trim();
                const subtitleText = (banner?.subtitle || "").trim();
                const showTextContent = Boolean(titleText && subtitleText);

                return (
                  <>
                    <div className="mx-auto max-w-[1800px] w-full overflow-hidden relative aspect-[1920/750] bg-[#f4f0ec]">
                      <Images
                        imgSrc={banner?.bgImage || bannerBg}
                        imgAlt={titleText || "Banner image"}
                        className="block w-full h-full object-cover"
                        priority={idx === 0}
                        loading={idx === 0 ? "eager" : "lazy"}
                        sizes="100vw"
                        width={1800}
                        height={900}
                      />

                      {/* ── Left Content — absolute, vertically centered-bottom ── */}
                      {showTextContent && (
                        <div className="absolute inset-0">
                          <div className="container px-4 sm:px-[30px] xl:px-0 h-full relative">
                            <div
                              className="
                        leftContent
                        absolute z-10
                        bottom-[12%] sm:bottom-[14%] lg:bottom-auto lg:top-[50%] lg:-translate-y-[10%]
                        left-4 sm:left-[30px] xl:left-0
                        w-[60%] sm:w-[48%] lg:w-[45%]
                      "
                            >
                              <div className="flex items-center gap-2 sm:gap-3">
                                <div className="w-6 sm:w-10 h-0.5 bg-second-red"></div>
                                <p className="texts_14_medium text-second-red text-[10px] sm:text-[12px] lg:text-[14px]">
                                  NEW TREND
                                </p>
                              </div>

                              <h1
                                className="
                          head_70_regular pb-2 text-head hidden  lg:block  "
                              >
                                <span className="whitespace-nowrap">
                                  {titleText}
                                </span>
                                <span className="head_70_bold block ">
                                  {subtitleText}
                                </span>
                              </h1>
                              <h1
                                className="
                          head_70_regular pb-2 text-head block  lg:hidden  "
                              >
                                <span className="whitespace-nowrap">
                                  {titleText}
                                </span>
                                <span className="  block   whitespace-nowrap">
                                  <span className="head_70_bold  ">
                                    {subtitleText}
                                  </span>
                                </span>
                              </h1>

                              <Button
                                className={"hover:after:w-24"}
                                btnText={"DISCOVER MORE"}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="absolute z-20 left-4 sm:left-[30px] xl:left-[195px] bottom-[4%] sm:bottom-[7%] xl:bottom-[58px] flex gap-1">
                        {sliderData.map((_, index) => (
                          <div
                            onClick={() =>
                              swiperRef.current?.slideToLoop(index)
                            }
                            key={index}
                            className="group relative flex items-center justify-center p-2 sm:p-3 cursor-pointer"
                          >
                            <div
                              className={`w-1.5 h-1.5 rounded-full transition-all duration-300
                              ${activeIndex === index ? "bg-black" : "bg-black "}`}
                            ></div>
                            <div
                              className={`absolute inset-0 border-2 border-black rounded-full transition-all duration-300
                              ${activeIndex === index ? "scale-100" : "scale-0 group-hover:scale-100"}`}
                            ></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                );
              })()}
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="absolute top-1/2 -left-10 -translate-y-[50%] hidden lg:block">
          <div className="  flex flex-col gap-y-6.25 z-10">
            <Link>
              <FaFacebookF className="text-[#767676]" size={15} />
            </Link>
            <Link>
              <FaTwitter className="text-[#767676]" size={15} />
            </Link>
            <Link>
              <FaInstagram className="text-[#767676]" size={15} />
            </Link>
            <Link>
              <FaPinterest className="text-[#767676]" size={15} />
            </Link>
            <Link>
              <p className="texts_14_medium text-[#767676] rotate-270 -ml-7.75 mt-6.5">
                FOLLOW US
              </p>
            </Link>
          </div>
        </div>
        <div className="absolute bottom-5.75 -right-20 -translate-y-[50%] hidden lg:block">
          <div className=" flex space-x-2.5 items-center rotate-270 z-10">
            <div className="w-7.5 h-0.5 bg-head"></div>
            <p className="texts_14_medium text-head">SCROLL</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;
