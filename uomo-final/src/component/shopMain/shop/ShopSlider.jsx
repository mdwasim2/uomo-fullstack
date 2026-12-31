"use client";

import "swiper/css";
import "swiper/css/pagination";
import { Link } from "react-router-dom";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import Images from "@/component/common/Images";
import { productPath } from "@/lib/product";

const ShopSlider = ({ products }) => (
  <Swiper
    modules={[Autoplay, Pagination]}
    pagination={{ clickable: true }}
    autoplay={{ delay: 6000, pauseOnMouseEnter: true }}
    className="uomo_dots mb-8 w-full bg-secondbg"
  >
    {products.slice(0, 3).map((product) => (
      <SwiperSlide key={product.id}>
        <Link
          to={productPath(product)}
          className="grid h-[260px] grid-cols-2 items-center lg:h-[340px]"
        >
          <span className="p-6 lg:p-12">
            <span className="line-clamp-3 head_26_medium text-head">
              {product.title}
            </span>
            <span className="mt-4 inline-block border-b-2 border-head uppercase texts_14_medium text-head">
              Shop now
            </span>
          </span>
          <Images
            imgSrc={product.thumbnail}
            sizes="50vw"
            className="h-full w-full object-cover object-top"
          />
        </Link>
      </SwiperSlide>
    ))}
  </Swiper>
);

export default ShopSlider;
