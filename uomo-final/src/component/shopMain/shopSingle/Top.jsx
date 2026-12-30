"use client";

import Container from "@/component/common/Container";
import { MdNavigateNext } from "react-icons/md";
import { GrFormPrevious } from "react-icons/gr";
import { FaRegHeart, FaHeart } from "react-icons/fa6";
import { BsShare } from "react-icons/bs";
import { useEffect, useMemo, useState } from "react";
import AddToCart from "../addToCart/AddToCart";
import ProductGallery from "./ProductGallery";
import ProductAccordion from "./ProductAccordion";
import SizeGuide from "./SizeGuide";
import useAllProduct from "@/coustomHook/useAllProduct";
import { productLayouts } from "@/helper/layoutVariants";
import { Link } from "react-router-dom";
import useCartStore from "@/store/cartSlice";
import useWishlistStore from "@/store/wishlist";

const Top = ({ product, layout = productLayouts[1] }) => {
  const [shareMessage, setShareMessage] = useState("");
  const { data: allProducts = [] } = useAllProduct();
  // for manage state
  let [count, setCount] = useState(1);
  const [open, isOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [variantError, setVariantError] = useState("");

  // for zustand state
  const addToCart = useCartStore((state) => state.addToCart);
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);
  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );
  const productId = product?._id || product?.id;
  const isLiked = useWishlistStore((state) =>
    state.wishlistItems.some((i) => i.id === productId),
  );

  const handleWishlist = () => {
    if (isLiked) {
      removeFromWishlist(productId);
    } else {
      addToWishlist({
        id: productId,
        title: product?.title || product?.name,
        price: product?.price,
        category: product?.category,
        thumbnail: product?.images?.[0] || product?.image,
        image: product?.images?.[0] || product?.image,
      });
    }
  };

  const formatBDT = (value) => {
    const numericValue = Number(value || 0);
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0,
    }).format(numericValue);
  };

  const hasHtmlDescription = /<[^>]+>/.test(product?.description || "");

  const variants = useMemo(
    () =>
      Array.isArray(product?.variants) ? product.variants.filter(Boolean) : [],
    [product?.variants],
  );

  const variantColors = useMemo(
    () => [...new Set(variants.map((item) => item?.color).filter(Boolean))],
    [variants],
  );

  const variantSizes = useMemo(
    () => [...new Set(variants.map((item) => item?.size).filter(Boolean))],
    [variants],
  );

  const availableSizes = useMemo(() => {
    if (!selectedColor) return variantSizes;
    return [
      ...new Set(
        variants
          .filter((item) => item?.color === selectedColor)
          .map((item) => item?.size)
          .filter(Boolean),
      ),
    ];
  }, [variants, variantSizes, selectedColor]);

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

  const selectedVariant = useMemo(() => {
    return (
      variants.find((item) => {
        const colorMatched = selectedColor
          ? item?.color === selectedColor
          : true;
        const sizeMatched = selectedSize ? item?.size === selectedSize : true;
        return colorMatched && sizeMatched;
      }) || null
    );
  }, [variants, selectedColor, selectedSize]);

  const galleryImages =
    (Array.isArray(selectedVariant?.images) && selectedVariant.images.length > 0
      ? selectedVariant.images
      : product?.images) || [];

  const displayPrice =
    Number(selectedVariant?.price) > 0
      ? selectedVariant?.price
      : product?.price;

  const stock = variants.length
    ? Number(selectedVariant?.stock || 0)
    : Number(product?.stock || 0);
  const isOutOfStock = stock < 1;
  const maxQuantity = Math.min(10, stock);

  const position = allProducts.findIndex((item) => item.id === productId);
  const previousProduct = position > 0 ? allProducts[position - 1] : null;
  const nextProduct = position >= 0 ? allProducts[position + 1] : null;

  const handleShare = async () => {
    const url = `${window.location.origin}/shop-single/${product?.slug || productId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: product?.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareMessage("Link copied");
    } catch (error) {
      // Closing the share sheet is not a failure
      if (error?.name !== "AbortError") setShareMessage(url);
    }
  };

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

  const handleUnMount = (value) => {
    isOpen(value);
  };

  useEffect(() => {
    if (!variants.length) {
      setSelectedColor("");
      setSelectedSize("");
      setVariantError("");
      return;
    }

    const firstVariant = variants[0];
    const nextColor = firstVariant?.color || variantColors[0] || "";
    const nextSize = firstVariant?.size || getSizesForColor(nextColor)[0] || "";

    setSelectedColor(nextColor);
    setSelectedSize(nextSize);
    setVariantError("");
  }, [product?.id, product?._id, variants, variantColors, variantSizes]);

  const handleShow = () => {
    if (!productId || isOutOfStock) return;

    if (variantColors.length > 0 && !selectedColor) {
      setVariantError("Please select a color");
      return;
    }

    if (variantSizes.length > 0 && !selectedSize) {
      setVariantError("Please select a size");
      return;
    }

    setVariantError("");

    const variantKey =
      selectedVariant?._id ||
      `${selectedColor || "na"}-${selectedSize || "na"}`;

    const itemToCart = {
      ...product,
      id: `${productId}-${variantKey}`,
      productId,
      variantId: selectedVariant?._id,
      color: selectedColor || selectedVariant?.color,
      size: selectedSize || selectedVariant?.size,
      sku: selectedVariant?.sku || product?.sku,
      price:
        Number(selectedVariant?.price) > 0
          ? selectedVariant.price
          : product?.price,
      images: galleryImages,
      thumbnail:
        (Array.isArray(galleryImages) && galleryImages[0]) ||
        product?.thumbnail,
      quantity: Math.min(count, maxQuantity),
    };

    isOpen(true);
    addToCart(itemToCart);
  };

  const handleMinus = () => {
    if (count > 1) {
      setCount(count - 1);
    }
  };
  const handlePlus = () => {
    if (count < maxQuantity) {
      setCount(count + 1);
    }
  };

  return (
    <section
      className={`relative mb-6 mt-[100px] lg:mt-[125px] lg:mb-25 ${layout.tinted ? "bg-[#f6f3ef] py-10" : ""}`}
    >
      {open && (
        <div
          className="fixed z-[999] bg-[#22222258] h-screen w-full top-0 left-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="h-full absolute right-0">
            <AddToCart unMount={handleUnMount} />
          </div>
        </div>
      )}

      <Container>
        <div
          className={`flex flex-col gap-y-8 xl:gap-x-15 ${layout.stacked ? "" : layout.reverse ? "xl:flex-row-reverse xl:justify-between" : "xl:flex-row"}`}
        >
          {/* Left Side: Images */}
          <div className="min-w-0">
            <ProductGallery
              images={galleryImages}
              title={product?.title}
              mode={layout.gallery}
            />
          </div>

          {/* Right Side: Product Details */}
          <div
            className={`min-w-0 flex-1 px-4 text-start md:px-20 lg:px-0 ${layout.sticky ? "xl:sticky xl:top-[110px] xl:self-start" : ""} ${layout.stacked ? "mx-auto w-full max-w-[720px]" : ""}`}
          >
            <div className="hidden xl:flex justify-between items-center mb-10">
              <h4 className="texts_14_medium text-head">
                {" "}
                <Link to={"/"}>HOME </Link>/ THE SHOP
              </h4>
              <div className="flex gap-x-6">
                {previousProduct && (
                  <Link
                    to={`/shop-single/${previousProduct.slug}`}
                    className="flex items-center gap-x-1 texts_14_medium text-head"
                  >
                    <GrFormPrevious /> PREV
                  </Link>
                )}
                {nextProduct && (
                  <Link
                    to={`/shop-single/${nextProduct.slug}`}
                    className="flex items-center gap-x-1 texts_14_medium text-head"
                  >
                    NEXT <MdNavigateNext />
                  </Link>
                )}
              </div>
            </div>

            <h3 className="text-xl xl:head_26_regular font-normal text-head">
              {product?.title}
            </h3>
            <h4 className="text-[22px] font-medium text-head mt-2">
              {formatBDT(displayPrice)}
            </h4>

            {hasHtmlDescription ? (
              <div
                className="texts_14_regular text-head max-w-125 leading-6 pt-4 lg:pt-6.25"
                dangerouslySetInnerHTML={{ __html: product?.description || "" }}
              />
            ) : (
              <p className="texts_14_regular text-head max-w-125 leading-6 pt-4 lg:pt-6.25">
                {product?.description}
              </p>
            )}

            {(variantSizes.length > 0 || variantColors.length > 0) && (
              <div className="pt-4 lg:pt-6 space-y-4">
                {variantSizes.length > 0 && (
                  <div className="flex items-center justify-between gap-x-6">
                    <div className="flex items-center gap-x-3 flex-wrap">
                      <p className="texts_13_regular text-head uppercase">
                        Sizes
                      </p>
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
                            className={`h-7 min-w-[28px] px-2 border texts_13_regular uppercase transition-colors ${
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
                    <SizeGuide />
                  </div>
                )}

                {variantColors.length > 0 && (
                  <div className="flex items-center gap-x-3 flex-wrap">
                    <p className="texts_13_regular text-head uppercase">
                      Color
                    </p>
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
                          className={`h-4 w-4 rounded-full border-2 transition-all ${
                            active
                              ? "ring-2 ring-[#d1d5db] border-white"
                              : "border-white hover:ring-2 hover:ring-[#e5e7eb]"
                          }`}
                          style={{ backgroundColor: resolveColorValue(color) }}
                        />
                      );
                    })}
                  </div>
                )}

                {variantError && (
                  <p className="texts_13_regular text-second-red">
                    {variantError}
                  </p>
                )}
              </div>
            )}
            {/* Buttons Container */}
            <div className="flex items-center gap-x-2.5 lg:gap-x-5 my-6 lg:my-8">
              {/* Quantity Selector */}
              <div className="w-[100px] lg:w-[125px] h-12 lg:h-[60px] border border-[#e4e4e4] flex items-center justify-between px-3 lg:px-5 shrink-0">
                <button
                  onClick={handleMinus}
                  className="cursor-pointer text-xl text-[#767676] hover:text-black transition-colors"
                >
                  -
                </button>
                <span className="text-head font-medium">{count}</span>
                <button
                  onClick={handlePlus}
                  className="cursor-pointer text-xl text-[#767676] hover:text-black transition-colors"
                >
                  +
                </button>
              </div>
              <button
                className="h-12 lg:w-[280px] lg:h-[60px] bg-head text-white text-[12px] lg:texts_14_medium tracking-widest cursor-pointer uppercase px-10 lg:px-0 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handleShow}
                disabled={isOutOfStock}
              >
                {isOutOfStock ? "OUT OF STOCK" : "ADD TO CART"}
              </button>
            </div>

            {/* Wishlist & Share */}
            <div className="flex gap-x-8 lg:pb-8">
              <button
                onClick={handleWishlist}
                className="text-head text-[13px] font-medium flex items-center gap-x-2 uppercase relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:w-[80%] after:border-b-2 after:border-head cursor-pointer"
              >
                {isLiked ? (
                  <FaHeart className="text-red-500" />
                ) : (
                  <FaRegHeart />
                )}
                {isLiked ? "Wishlisted" : "Add to wishlist"}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="text-head text-[13px] font-medium flex items-center gap-x-2 uppercase cursor-pointer"
              >
                <BsShare /> Share
              </button>
              <span role="status" className="texts_13_regular text-second">
                {shareMessage}
              </span>
            </div>

            {/* Meta Info */}
            <div className="space-y-1 mt-8">
              <h5 className="texts_13_regular text-[#767676]">
                SKU:{" "}
                <span className="text-head">
                  {selectedVariant?.sku || product?.sku}
                </span>
              </h5>
              <h5 className="texts_13_regular text-[#767676]">
                Categories:{" "}
                <span className="text-head">{product?.category}</span>
              </h5>
              <h5 className="texts_13_regular text-[#767676]">
                Tags:{" "}
                <span className="text-head">
                  {product?.tags?.length ? product.tags.join(", ") : "-"}
                </span>
              </h5>
              <h5 className="texts_13_regular text-[#767676]">
                Variants:{" "}
                <span className="text-head">{variants.length || 0}</span>
              </h5>
            </div>
            {layout.details === "inline" && (
              <ProductAccordion product={product} inline />
            )}
          </div>
        </div>
      </Container>
    </section>
  );
};

export default Top;
