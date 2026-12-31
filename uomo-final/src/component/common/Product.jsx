"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { isSoldOut, productPath, salePercent, toCartItem } from "@/lib/product";
import useCartStore from "@/store/cartSlice";
import useUiStore from "@/store/ui";
import Images from "./Images";
import Price from "./Price";
import QuickAdd from "./QuickAdd";
import WishlistButton from "./WishlistButton";

/** Product card used in every grid and carousel. */
const Product = ({
  product,
  priority,
  headingLevel: Heading = "h3",
  sizes = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw",
}) => {
  const [isChoosing, setIsChoosing] = useState(false);
  const addToCart = useCartStore((state) => state.addToCart);
  const openCart = useUiStore((state) => state.openCart);
  const path = productPath(product);
  const sale = salePercent(product);
  const soldOut = isSoldOut(product);
  const label = product.brand || product.category;

  const handleAdd = async () => {
    if (product.variants.length) {
      setIsChoosing(true);
    } else if (await addToCart(toCartItem(product))) {
      openCart();
    }
  };

  return (
    <article className="group">
      <div className="relative aspect-[33/40] overflow-hidden bg-secondbg">
        <Link to={path} tabIndex={-1} aria-hidden="true">
          <Images
            imgSrc={product.thumbnail}
            priority={priority}
            sizes={sizes}
            className={`h-full w-full object-cover object-top ${soldOut ? "opacity-60" : ""}`}
          />
          {product.images[1] && !soldOut && (
            <Images
              imgSrc={product.images[1]}
              sizes={sizes}
              className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}
        </Link>
        {(soldOut || sale > 0) && (
          <span
            className={`pointer-events-none absolute left-3 top-3 px-2 texts_13_regular ${soldOut ? "bg-white text-head" : "bg-red text-white"}`}
          >
            {soldOut ? "Sold out" : `−${sale}%`}
          </span>
        )}
        {!soldOut && (
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add to cart: ${product.title}`}
            className="absolute inset-x-3 bottom-3 h-11 bg-white texts_14_medium uppercase text-head transition-[opacity,background-color,color] duration-200 hover:bg-head hover:text-white focus-visible:opacity-100 lg:inset-x-6 lg:bottom-6 lg:h-12 lg:opacity-0 lg:group-hover:opacity-100"
          >
            Add to cart
          </button>
        )}
      </div>
      <div className="flex gap-2 pt-3">
        <div className="min-w-0 flex-1">
          {label && (
            <p className="truncate texts_14_regular text-second">{label}</p>
          )}
          <Heading className="font-normal! texts_16_regular text-head">
            <Link to={path} className="block truncate hover:text-red">
              {product.title}
            </Link>
          </Heading>
          <Price product={product} />
        </div>
        <WishlistButton
          product={product}
          className="-mr-2 h-10 w-10 shrink-0"
        />
      </div>
      {isChoosing && (
        <QuickAdd product={product} onClose={() => setIsChoosing(false)} />
      )}
    </article>
  );
};

export default Product;
