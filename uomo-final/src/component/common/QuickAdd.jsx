"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import useVariantSelection from "@/coustomHook/useVariantSelection";
import { productPath, stockOf, toCartItem } from "@/lib/product";
import useCartStore from "@/store/cartSlice";
import useUiStore from "@/store/ui";
import Images from "./Images";
import Price from "./Price";
import Sheet from "./Sheet";
import VariantPicker from "./VariantPicker";

/** Pick a color and size without leaving the list. */
const QuickAdd = ({ product, onClose }) => {
  const selection = useVariantSelection(product);
  const addToCart = useCartStore((state) => state.addToCart);
  const openCart = useUiStore((state) => state.openCart);
  const [isAdding, setIsAdding] = useState(false);
  const { variant } = selection;
  const isAvailable = stockOf(product, variant) > 0;

  const handleAdd = async () => {
    setIsAdding(true);
    const isAdded = await addToCart(toCartItem(product, variant));
    setIsAdding(false);
    onClose();
    if (isAdded) openCart();
  };

  return (
    <Sheet
      open
      onClose={onClose}
      title="Choose an option"
      side="center"
      footer={
        <button
          type="button"
          disabled={!isAvailable || isAdding}
          onClick={handleAdd}
          className="btn w-full"
        >
          {isAvailable ? "Add to cart" : "Sold out"}
        </button>
      }
    >
      <div className="p-6">
        <div className="flex gap-5 pb-6">
          <Images
            imgSrc={variant?.images?.[0] || product.thumbnail}
            sizes="96px"
            className="h-[120px] w-[96px] shrink-0 bg-secondbg object-cover object-top"
          />
          <div className="self-center">
            <p className="texts_18_medium text-head">{product.title}</p>
            <Price product={product} variant={variant} />
            <Link
              to={productPath(product)}
              onClick={onClose}
              className="mt-2 inline-block texts_14_regular text-second underline underline-offset-4 hover:text-head"
            >
              See details
            </Link>
          </div>
        </div>
        <VariantPicker selection={selection} />
      </div>
    </Sheet>
  );
};

export default QuickAdd;
