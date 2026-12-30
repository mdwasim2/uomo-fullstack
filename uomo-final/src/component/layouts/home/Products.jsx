"use client";

import Button from "@/component/common/Button";
import Container from "@/component/common/Container";
import NotFoundPage from "@/component/common/NotFoundPage";
import Product from "@/component/common/Product";
import ProductSkeleton from "@/component/common/ProductSkeleton";
import useHomeProducts from "@/coustomHook/useHomeProducts";
import { homeTrendyFilters } from "@/helper/projectArrayObj";
import React, { useState } from "react";
import { Link } from "react-router-dom";

const Products = ({ initialProducts = [] }) => {
  const [activeFilter, setActiveFilter] = useState(homeTrendyFilters[0].filter);

  const {
    data: productData,
    isLoading: productLoading,
    isError: prductError,
  } = useHomeProducts({ initialData: initialProducts });

  const visibleProducts = React.useMemo(() => {
    if (!Array.isArray(productData) || productData.length === 0) {
      return [];
    }

    if (activeFilter === "all") {
      return productData;
    }

    return productData.filter((item) => {
      if (activeFilter === "newArrivals" && item?.stock > 0) return true;
      if (activeFilter === "bestSeller" && item?.stock > 20) return true;
      if (activeFilter === "topRating" && item?.isActive) return true;
      return false;
    });
  }, [productData, activeFilter]);

  const handleFilterClick = (filterValue) => {
    setActiveFilter(filterValue);
  };

  if (
    productLoading &&
    (!Array.isArray(productData) || productData.length === 0)
  ) {
    return (
      <section className="  mt-[150px] md:mt-[178px] lg:mt-48.5">
        <Container>
          <div className="   grid lg:grid-cols-4 grid-cols-2 md:gap-7.5 gap-3.5  ">
            {[...new Array(8)].map((_, index) => {
              return <ProductSkeleton key={index} />;
            })}
          </div>
        </Container>
      </section>
    );
  }
  if (
    prductError &&
    (!Array.isArray(productData) || productData.length === 0)
  ) {
    return <NotFoundPage />;
  }

  return (
    <>
      <section className=" mt-[38px] md:mt-[60px] lg:mt-23.5">
        <Container>
          <div className="heading text-center">
            <h2 className="lg:head_35_regular font-medium text-[26px]  text-head">
              OUR TRENDY{" "}
              <span className="lg:head_35_bold font-bold text-[26px] text-head">
                PRODUCTS
              </span>
            </h2>
            <div className="flex flex-wrap justify-center items-center lg:gap-10 gap-4 mt-4 lg:mt-7.75">
              {homeTrendyFilters.map((items, index) => {
                const isActive = activeFilter === items.filter;
                return (
                  <button
                    key={index}
                    type="button"
                    data-filter={items.filter}
                    onClick={() => handleFilterClick(items.filter)}
                    className={`lg:texts_16_medium text-[14px] duration-500 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-head after:transition-all after:duration-400 ${
                      isActive
                        ? "text-head after:w-[60%]"
                        : "text-second hover:text-head after:w-0 hover:after:w-[60%]"
                    }`}
                  >
                    {items.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-5.5 grid lg:grid-cols-4 grid-cols-2 md:gap-7.5 gap-3.5">
            {visibleProducts.map((items, index) => (
              <div key={items?.id || items?.slug || index}>
                <Product
                  imgSrc={items?.thumbnail}
                  imgAlt={items?.title}
                  catagory={items?.category}
                  itemName={items?.title}
                  itemPrice={items?.price}
                  id={items?.id}
                  product={items}
                />
              </div>
            ))}
          </div>
          <div className="mt-10.5 text-center">
            <Link to={"/shop"}>
              <Button
                className={"hover:after:w-24"}
                btnText={"SEE ALL PRODUCT"}
              />
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
};

export default Products;
