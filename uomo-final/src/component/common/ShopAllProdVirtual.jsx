"use client";

import React, { useMemo } from "react";
import Product from "./Product";
import { Progress } from "@/components/ui/progress";

const colsMap = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
};

const gapMap = {
  2: "gap-3 sm:gap-4 md:gap-5 lg:gap-6",
  3: "gap-3 sm:gap-4 md:gap-5 lg:gap-6.5",
  4: "gap-4 sm:gap-5 md:gap-6 lg:gap-7.5",
};

const ShopAllProdVirtual = ({ allProductItems, cols = 4 }) => {
  const products = useMemo(() => allProductItems || [], [allProductItems]);
  const showItems = products.length;
  const gridCols = colsMap[cols] ?? colsMap[4];
  const gridGap = gapMap[cols] ?? gapMap[4];

  return (
    <div>
      <div className={`grid ${gridCols} ${gridGap} px-2 sm:px-0`}>
        {products.map((items, index) => (
          <Product
            key={`${items?.id || items?._id || "product"}-${index}`}
            imgAlt={items?.title}
            catagory={items?.category || items?.catagory}
            itemName={items?.title}
            itemPrice={items?.price}
            discountPrice={items?.discount}
            imgSrc={items?.thumbnail}
            id={items?.id}
            product={items}
          />
        ))}
      </div>

      <div className="mt-[50px] flex flex-col items-center w-full max-w-full sm:max-w-[90%] md:max-w-75 mx-auto uppercase px-4 sm:px-0">
        <p className="texts_14_medium text-black pb-1.25">
          Showing {showItems} of {products.length} Items
        </p>
        <Progress
          value={
            products.length
              ? (Math.min(showItems, products.length) / products.length) * 100
              : 0
          }
          className="h-full w-full bg-[#E4E4E4] [&>div]:bg-black transition-all duration-500 items-center rounded-[10px]"
        />
      </div>
    </div>
  );
};

export default ShopAllProdVirtual;
