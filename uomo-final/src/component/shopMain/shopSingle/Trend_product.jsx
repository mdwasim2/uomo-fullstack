"use client";

import { useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import Container from "@/component/common/Container";
import Product from "@/component/common/Product";
import useAllProduct from "@/coustomHook/useAllProduct";

const Arrow = ({ label, onClick, className = "", children }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className={`cursor-pointer text-[#b5b5b5] transition-colors duration-300 hover:text-head ${className}`}
  >
    {children}
  </button>
);

const Trend_product = ({ currentProduct }) => {
  const [swiper, setSwiper] = useState(null);
  const [isLocked, setIsLocked] = useState(true);
  const { data: allProductData } = useAllProduct();

  const relatedProducts = (allProductData || [])
    .filter((item) => {
      const itemId = String(item?.id ?? item?._id);
      const currentId = String(currentProduct?.id ?? currentProduct?._id);
      if (itemId === currentId) return false;

      if (currentProduct?.category) {
        return item?.category === currentProduct?.category;
      }

      return true;
    })
    .slice(0, 8);

  if (!relatedProducts.length) return null;

  const previous = () => swiper?.slidePrev();
  const next = () => swiper?.slideNext();
  const sideArrow =
    "absolute top-[40%] hidden -translate-y-1/2 min-[1500px]:block";

  return (
    <section className="mt-15 mb-15 lg:mt-25 lg:mb-25">
      <Container>
        <div className="flex items-center justify-between">
          <h2 className="head_26_regular text-head">
            RELATED <span className="head_26_bold">PRODUCTS</span>
          </h2>
          {!isLocked && (
            <div className="flex gap-x-2 min-[1500px]:hidden">
              <Arrow label="Previous products" onClick={previous}>
                <FiChevronLeft size={28} />
              </Arrow>
              <Arrow label="Next products" onClick={next}>
                <FiChevronRight size={28} />
              </Arrow>
            </div>
          )}
        </div>
        <div className="relative mt-6 lg:mt-8.5">
          {!isLocked && (
            <>
              <Arrow
                label="Previous products"
                onClick={previous}
                className={`${sideArrow} -left-12`}
              >
                <FiChevronLeft size={32} />
              </Arrow>
              <Arrow
                label="Next products"
                onClick={next}
                className={`${sideArrow} -right-12`}
              >
                <FiChevronRight size={32} />
              </Arrow>
            </>
          )}
          <Swiper
            onSwiper={(instance) => {
              setSwiper(instance);
              setIsLocked(instance.isLocked);
            }}
            onLock={() => setIsLocked(true)}
            onUnlock={() => setIsLocked(false)}
            watchOverflow
            rewind
            slidesPerView={2}
            spaceBetween={14}
            breakpoints={{
              768: { slidesPerView: 3, spaceBetween: 24 },
              1024: { slidesPerView: 4, spaceBetween: 30 },
            }}
          >
            {relatedProducts.map((item) => (
              <SwiperSlide key={item?.id || item?._id}>
                <Product
                  catagory={item?.category}
                  imgSrc={item?.thumbnail}
                  itemName={item?.title}
                  itemPrice={item?.price}
                  id={item?.id || item?._id}
                  product={item}
                  discountPrice={
                    item?.discountPercentage
                      ? (
                          item?.price -
                          (item?.price * item?.discountPercentage) / 100
                        ).toFixed(2)
                      : null
                  }
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </Container>
    </section>
  );
};

export default Trend_product;
