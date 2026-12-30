"use client";

import React, { useEffect, useMemo, useState } from "react";
import Images from "./Images";
import { FaHeart } from "react-icons/fa6";
import { Link } from "react-router-dom";
import useWishlistStore from "@/store/wishlist";
import useCartStore from "@/store/cartSlice";
import productFallback from "@/assets/images/product.png";

const Product = ({
  imgSrc,
  imgAlt,
  catagory,
  itemName,
  itemPrice,
  discountPrice,
  id,
  product,
}) => {
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);
  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );
  const addToCart = useCartStore((state) => state.addToCart);
  const [added, setAdded] = useState(false);
  const [isVariantPickerOpen, setIsVariantPickerOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [variantError, setVariantError] = useState("");
  const isLiked = useWishlistStore((state) =>
    state.wishlistItems.some((i) => i.id === id),
  );

  const variants = useMemo(
    () =>
      Array.isArray(product?.variants) ? product.variants.filter(Boolean) : [],
    [product?.variants],
  );

  const hasVariants = variants.length > 0;

  const variantColors = useMemo(
    () => [...new Set(variants.map((item) => item?.color).filter(Boolean))],
    [variants],
  );

  const variantSizes = useMemo(
    () => [...new Set(variants.map((item) => item?.size).filter(Boolean))],
    [variants],
  );

  const getSizesForColor = (color) => {
    if (!color) return variantSizes;

    return [
      ...new Set(
        variants
          .filter((item) => item?.color === color)
          .map((item) => item?.size)
          .filter(Boolean),
      ),
    ];
  };

  const availableSizes = useMemo(
    () => getSizesForColor(selectedColor),
    [selectedColor, variants],
  );

  const selectedVariant = useMemo(() => {
    if (!variants.length) return null;

    return (
      variants.find((item) => {
        const colorMatched = selectedColor
          ? item?.color === selectedColor
          : true;
        const sizeMatched = selectedSize ? item?.size === selectedSize : true;

        return colorMatched && sizeMatched;
      }) || variants[0]
    );
  }, [variants, selectedColor, selectedSize]);

  useEffect(() => {
    if (!hasVariants) return;

    const firstVariant = variants[0];
    const defaultColor = firstVariant?.color || variantColors[0] || "";
    const defaultSize =
      firstVariant?.size || getSizesForColor(defaultColor)[0] || "";

    setSelectedColor(defaultColor);
    setSelectedSize(defaultSize);
    setVariantError("");
  }, [hasVariants, variants, variantColors]);

  const handleWishlist = () => {
    console.log("clicked, id:", id);
    console.log("isLiked:", isLiked);

    if (isLiked) {
      removeFromWishlist(id);
    } else {
      const itemToAdd = product || {
        id,
        title: itemName,
        price: itemPrice,
        category: catagory,
        thumbnail: imgSrc,
      };
      console.log("adding to wishlist:", itemToAdd);
      addToWishlist(itemToAdd);
      console.log("added!");
    }
  };

  const resolvedImgSrc =
    imgSrc || product?.images?.[0] || product?.image || productFallback;

  const productLabel = product?.brand || catagory || product?.category || "";
  const productDetailKey = product?.slug || id || product?._id || "";

  const resolveColorValue = (colorName) => {
    const value = String(colorName || "").toLowerCase();
    const colorMap = {
      black: "#1a1a1a",
      white: "#f5f5f5",
      red: "#d72638",
      blue: "#2563eb",
      green: "#22c55e",
      yellow: "#f59e0b",
      gray: "#9ca3af",
      grey: "#9ca3af",
      brown: "#7c5a3a",
      navy: "#1e3a8a",
      pink: "#ec4899",
      purple: "#7c3aed",
      orange: "#f97316",
    };

    return colorMap[value] || "#2f2f2f";
  };

  const triggerAddedState = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const buildCartItem = () => {
    const productId = id || product?.id || product?._id;
    if (!productId) return null;

    const variantKey =
      selectedVariant?._id ||
      `${selectedColor || "na"}-${selectedSize || "na"}`;
    const activeImages =
      Array.isArray(selectedVariant?.images) &&
      selectedVariant.images.length > 0
        ? selectedVariant.images
        : Array.isArray(product?.images) && product.images.length > 0
          ? product.images
          : [resolvedImgSrc];

    return {
      id: hasVariants ? `${productId}-${variantKey}` : productId,
      productId,
      variantId: selectedVariant?._id || "",
      title: itemName || product?.title || product?.name || "Product",
      name: itemName || product?.title || product?.name || "Product",
      price: Number(
        selectedVariant?.price ??
          product?.price ??
          discountPrice ??
          itemPrice ??
          0,
      ),
      category: catagory || product?.category || "",
      thumbnail: activeImages[0] || resolvedImgSrc,
      images: activeImages,
      color: selectedColor || selectedVariant?.color || "",
      size: selectedSize || selectedVariant?.size || "",
      sku: selectedVariant?.sku || product?.sku || "",
      quantity: 1,
    };
  };

  const handleConfirmVariantAdd = () => {
    if (variantColors.length > 0 && !selectedColor) {
      setVariantError("Please select a color");
      return;
    }

    if (variantSizes.length > 0 && !selectedSize) {
      setVariantError("Please select a size");
      return;
    }

    const cartItem = buildCartItem();
    if (!cartItem) return;

    addToCart(cartItem);
    setIsVariantPickerOpen(false);
    setVariantError("");
    triggerAddedState();
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (hasVariants) {
      setIsVariantPickerOpen(true);
      return;
    }

    const cartItem = buildCartItem();
    if (!cartItem) return;

    addToCart(cartItem);
    triggerAddedState();
  };

  return (
    <>
      {isVariantPickerOpen && (
        <div className="fixed inset-0 z-[1000] bg-black/40 flex items-center justify-center px-4">
          <div className="w-full max-w-[380px] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.18)] relative">
            <button
              type="button"
              onClick={() => {
                setIsVariantPickerOpen(false);
                setVariantError("");
              }}
              className="absolute top-3 right-3 text-head text-xl cursor-pointer"
            >
              ×
            </button>
            <p className="texts_16_regular text-head mb-1">Select Variant</p>
            <p className="texts_14_regular text-second mb-5 line-clamp-2">
              {itemName || product?.title || product?.name}
            </p>

            {variantSizes.length > 0 && (
              <div className="mb-4">
                <p className="texts_13_regular text-head uppercase mb-2">
                  Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setVariantError("");
                        }}
                        className={`h-8 min-w-[34px] px-3 border texts_13_regular uppercase transition-colors ${
                          active
                            ? "bg-head text-white border-head"
                            : "border-footer text-[#767676] hover:border-head hover:text-head"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {variantColors.length > 0 && (
              <div className="mb-4">
                <p className="texts_13_regular text-head uppercase mb-2">
                  Color
                </p>
                <div className="flex flex-wrap gap-3">
                  {variantColors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        title={color}
                        onClick={() => {
                          setSelectedColor(color);
                          const nextSizes = getSizesForColor(color);
                          if (!nextSizes.includes(selectedSize)) {
                            setSelectedSize(nextSizes[0] || "");
                          }
                          setVariantError("");
                        }}
                        className={`h-5 w-5 rounded-full border-2 transition-all ${
                          active
                            ? "ring-2 ring-[#d1d5db] border-white"
                            : "border-white hover:ring-2 hover:ring-[#e5e7eb]"
                        }`}
                        style={{ backgroundColor: resolveColorValue(color) }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {variantError && (
              <p className="texts_13_regular text-red mb-4">{variantError}</p>
            )}

            <button
              type="button"
              onClick={handleConfirmVariantAdd}
              className="w-full bg-head text-white texts_14_medium py-3 hover:bg-[#DB4444] transition-colors cursor-pointer"
            >
              ADD TO CART
            </button>
          </div>
        </div>
      )}

      <div className="w-full h-fit relative group shadow-[0_4px_16px_rgba(99,102,241,0.15)]">
        <div className="relative overflow-hidden bg-gray-100 aspect-[3/4]">
          <Images
            className={
              "w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            }
            imgSrc={resolvedImgSrc}
            imgAlt={imgAlt || itemName || "product"}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          />
          {/* Add To Cart Start */}
          <button
            type="button"
            onClick={handleAddToCart}
            className="texts_14_medium text-white bg-head w-full pt-4 pb-2.5 text-center absolute bottom-0 lg:bottom-4 left-1/2 -translate-x-1/2 lg:opacity-0 lg:translate-y-[50%] lg:group-hover:opacity-100 lg:group-hover:translate-y-0 ease-in-out duration-500 whitespace-nowrap cursor-pointer"
          >
            {added ? "ADDED" : "ADD TO CART"}
          </button>
          {/* Add To Cart End*/}
        </div>
        {/* Product Description Start */}
        <div className="mt-3.5 px-5 pb-3">
          <div className="flex justify-between items-center">
            <p className="texts_14_regular text-second">{productLabel}</p>
            <div onClick={handleWishlist} className="cursor-pointer">
              {isLiked ? (
                <FaHeart className="text-red cursor-pointer" size={14} />
              ) : (
                <FaHeart className="text-second cursor-pointer" size={14} />
              )}
            </div>
          </div>
          <Link to={`/shop-single/${productDetailKey}`}>
            <span className="texts_16_regular truncate text-head pt-0.5 line-clamp-2">
              {itemName}
            </span>
          </Link>
          <div className="flex gap-2 items-center">
            {discountPrice ? (
              <>
                <p className="texts_16_regular text-second line-through">
                  BDT {itemPrice}
                </p>
                <p className="texts_16_regular text-red font-bold">
                  BDT {discountPrice}
                </p>
              </>
            ) : (
              <p className="texts_16_regular text-head">BDT {itemPrice}</p>
            )}
          </div>
        </div>
        {/* Product Description End */}
      </div>
    </>
  );
};

export default Product;
