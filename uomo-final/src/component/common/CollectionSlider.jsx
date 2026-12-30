"use client";

import allIcons from "@/helper/iconProvider";

import React from "react";
import { GiCelebrationFire } from "react-icons/gi";
import { Swiper, SwiperSlide } from "swiper/react";
// import required modules
import { FreeMode, Navigation, Autoplay } from "swiper/modules";
import Product from "./Product";

const CollectionSlider = ({
  collectionHeading,
  description,
  iconClassName,
  isHot,
  prevButton,
  nextButton,
  products = [],
}) => {
  // for icons
  const { chevron } = allIcons;

  const [sortOption, setSortOption] = React.useState("default");

  const sortedProducts = React.useMemo(() => {
    const nextProducts = Array.isArray(products) ? [...products] : [];

    if (sortOption === "price-low") {
      return nextProducts.sort(
        (left, right) => Number(left?.price || 0) - Number(right?.price || 0),
      );
    }

    if (sortOption === "price-high") {
      return nextProducts.sort(
        (left, right) => Number(right?.price || 0) - Number(left?.price || 0),
      );
    }

    return nextProducts;
  }, [products, sortOption]);

  const renderSlides = (slidesPerView, spaceBetween, wrapperClassName) => (
    <div className={wrapperClassName}>
      <button
        className={`${prevButton} absolute left-[-25px] top-1/2 z-10 flex h-[40px] w-[40px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-footer bg-white`}
      >
        <span className="text-xl text-gray_00">{chevron[0].icon}</span>
      </button>
      <button
        className={`${nextButton} absolute right-[-25px] top-1/2 z-10 flex h-[40px] w-[40px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-footer bg-white`}
      >
        <span className="text-xl text-gray_00">{chevron[1].icon}</span>
      </button>
      <Swiper
        slidesPerView={slidesPerView}
        spaceBetween={spaceBetween}
        freeMode={true}
        autoplay={{
          delay: 2500,
          disableOnInteraction: false,
        }}
        modules={[FreeMode, Navigation, Autoplay]}
        className="mySwiper"
        navigation={{
          prevEl: `.${prevButton}`,
          nextEl: `.${nextButton}`,
        }}
      >
        {sortedProducts.map((product) => (
          <SwiperSlide key={product?._id || product?.id || product?.slug}>
            <Product
              id={product?._id || product?.id}
              product={product}
              imgSrc={product?.thumbnail || product?.images?.[0]}
              imgAlt={product?.name || product?.title}
              catagory={product?.category || product?.brand || ""}
              itemName={product?.name || product?.title || "Product"}
              itemPrice={Number(product?.price || 0)}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-x-2">
        <div>
          <h2 className="head_35_bold text-head flex gap-x-5 items-center">
            {collectionHeading}{" "}
            <span
              className={`text-2xl text-orange-500 hidden sm:block ${
                isHot ? "" : "hidden"
              } ${iconClassName}`}
            >
              <GiCelebrationFire />
            </span>
          </h2>
          {description ? (
            <p className="mt-2 max-w-[760px] texts_14_regular text-second">
              {description}
            </p>
          ) : null}
        </div>
        <select
          className="border p-2"
          value={sortOption}
          onChange={(event) => setSortOption(event.target.value)}
        >
          <option value="default">Default Sorting</option>
          <option value="price-low">Price Low to High</option>
          <option value="price-high">Price High to Low</option>
        </select>
      </div>
      <div className="mt-10">
        {sortedProducts.length === 0 ? (
          <div className="rounded-sm border border-dashed border-footer px-5 py-10 text-center texts_16_regular text-second">
            No products are assigned to this collection yet.
          </div>
        ) : (
          <>
            {renderSlides(4, 30, "relative hidden lg:block")}
            {renderSlides(
              3,
              25,
              "relative hidden md:block lg:hidden xl:hidden 2xl:hidden",
            )}
            {renderSlides(
              2,
              10,
              "relative block md:hidden lg:hidden xl:hidden 2xl:hidden",
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CollectionSlider;
