"use client";

import Container from "@/component/common/Container";
import Product from "@/component/common/Product";
import React, { useMemo, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import allIcons from "@/helper/iconProvider";
import useAllLimitedEditions from "@/coustomHook/useAllLimitedEditions";
import ProductSkeleton from "@/component/common/ProductSkeleton";

const normalizeProduct = (product) => {
  const thumbnail =
    (Array.isArray(product?.images) && product.images[0]) ||
    product?.image ||
    "";
  return {
    ...product,
    id: product?._id || product?.id,
    title: product?.name || product?.title || "",
    thumbnail,
    price: product?.price,
    catagory: product?.category?.name || product?.catagory || "",
  };
};

const LimitedEdition = ({
  initialLimitedEditions = [],
  fallbackProducts = [],
}) => {
  const { chevron } = allIcons;
  const swiperRef = useRef(null);

  const { data: limitedData, isLoading: limitedLoading } =
    useAllLimitedEditions({ initialData: initialLimitedEditions });

  const slides = useMemo(() => {
    if (Array.isArray(limitedData) && limitedData.length > 0) {
      return limitedData
        .filter((item) => item?.product)
        .map((item) => normalizeProduct(item.product));
    }
    if (Array.isArray(fallbackProducts) && fallbackProducts.length > 0) {
      return fallbackProducts.map(normalizeProduct);
    }
    return [];
  }, [limitedData, fallbackProducts]);

  if (limitedLoading && slides.length === 0) {
    return (
      <section className="mt-[37px] lg:mt-22.75">
        <Container>
          <div className="hidden lg:block ">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4  gap-[30px]">
              <ProductSkeleton />
              <ProductSkeleton />
              <ProductSkeleton />
              <ProductSkeleton />
            </div>
          </div>
          <div className="hidden lg:hidden md:block">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4  gap-[30px]">
              <ProductSkeleton />
              <ProductSkeleton />
              <ProductSkeleton />
            </div>
          </div>
          <div className="block lg:hidden md:hidden">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4  gap-[30px]">
              <ProductSkeleton />
              <ProductSkeleton />
            </div>
          </div>
        </Container>
      </section>
    );
  }

  if (slides.length === 0) {
    return null;
  }

  return (
    <>
      <section className=" mt-[37px] lg:mt-22.75">
        <Container>
          <div className="text-center">
            <h2 className="head_35_regular text-head">
              LIMITED <span className="head_35_bold text-head">EDITION</span>
            </h2>
          </div>
          <div className="hidden lg:block mt-8.25 relative">
            <button className="lg-swiper-button-prev absolute left-[-10px]  top-[50%] -translate-y-1/2  h-[35px] w-[35px] border border-footer rounded-full flex justify-center items-center bg-white z-10 cursor-pointer">
              <span className="text-xl text-second">{chevron[0].icon}</span>
            </button>
            <button className="lg-swiper-button-next absolute right-[-10px]  top-[50%] -translate-y-1/2  h-[35px] w-[35px] border border-footer rounded-full flex justify-center items-center bg-white z-10 cursor-pointer ">
              <span className="text-xl text-second">{chevron[1].icon}</span>
            </button>
            <Swiper
              className="!pb-6 !pt-1"
              onSwiper={(swiper) => (swiperRef.current = swiper)}
              modules={[Autoplay, Navigation]}
              spaceBetween={30}
              slidesPerView={4}
              loop={true}
              autoplay={{
                delay: 3000,
                disableOnInteraction: false,
              }}
              navigation={{
                prevEl: ".lg-swiper-button-prev",
                nextEl: ".lg-swiper-button-next",
              }}
            >
              {slides?.map((items, index) => {
                return (
                  <SwiperSlide key={items.id || index}>
                    <Product
                      imgSrc={items?.thumbnail}
                      imgAlt={items?.thumbnail}
                      catagory={items?.catagory}
                      itemName={items?.title}
                      itemPrice={items?.price}
                      id={items?.id}
                      product={items}
                    />
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>
          <div className="lg:hidden md:hidden block mt-3 relative">
            <button className="xs-swiper-button-prev absolute left-[-10px]  top-[30%] -translate-y-1/2  h-[35px] w-[35px] border border-footer rounded-full flex justify-center items-center bg-white z-10 cursor-pointer">
              <span className="text-xl text-second">{chevron[0].icon}</span>
            </button>
            <button className="xs-swiper-button-next absolute right-[-10px]  top-[30%] -translate-y-1/2  h-[35px] w-[35px] border border-footer rounded-full flex justify-center items-center bg-white z-10 cursor-pointer">
              <span className="text-xl text-second">{chevron[1].icon}</span>
            </button>
            <Swiper
              className="!pb-6 !pt-1"
              onSwiper={(swiper) => (swiperRef.current = swiper)}
              modules={[Autoplay, Navigation]}
              spaceBetween={30}
              slidesPerView={2}
              loop={true}
              autoplay={{
                delay: 3000,
                disableOnInteraction: false,
              }}
              style={{ zIndex: 0 }}
              navigation={{
                prevEl: ".xs-swiper-button-prev",
                nextEl: ".xs-swiper-button-next",
              }}
            >
              {slides?.map((items, index) => {
                return (
                  <SwiperSlide key={items.id || index}>
                    <Product
                      imgSrc={items?.thumbnail}
                      imgAlt={items?.thumbnail}
                      catagory={items?.catagory}
                      itemName={items?.title}
                      itemPrice={items?.price}
                      id={items?.id}
                      product={items}
                    />
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>
          <div className="hidden md:block lg:hidden mt-5 relative">
            <button className="md-swiper-button-prev absolute left-[-10px]  top-[50%] -translate-y-1/2  h-[35px] w-[35px] border border-footer rounded-full flex justify-center items-center bg-white z-10 cursor-pointer">
              <span className="text-xl text-second">{chevron[0].icon}</span>
            </button>
            <button className="md-swiper-button-next absolute right-[-10px]  top-[50%] -translate-y-1/2  h-[35px] w-[35px] border border-footer rounded-full flex justify-center items-center bg-white z-10 cursor-pointer ">
              <span className="text-xl text-second">{chevron[1].icon}</span>
            </button>
            <Swiper
              className="!pb-6 !pt-1"
              onSwiper={(swiper) => (swiperRef.current = swiper)}
              modules={[Autoplay, Navigation]}
              spaceBetween={30}
              slidesPerView={3}
              loop={true}
              autoplay={{
                delay: 3000,
                disableOnInteraction: false,
              }}
              navigation={{
                prevEl: ".md-swiper-button-prev",
                nextEl: ".md-swiper-button-next",
              }}
            >
              {slides?.map((items, index) => {
                return (
                  <SwiperSlide key={items.id || index}>
                    <Product
                      imgSrc={items?.thumbnail}
                      imgAlt={items?.thumbnail}
                      catagory={items?.catagory}
                      itemName={items?.title}
                      itemPrice={items?.price}
                      id={items?.id}
                      product={items}
                    />
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>
        </Container>
      </section>
    </>
  );
};

export default LimitedEdition;
