"use client";

import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import zoomIcon from "@/assets/images/zoomIcon.png";
import { MdNavigateNext } from "react-icons/md";
import { GrFormPrevious } from "react-icons/gr";
import { FaRegHeart, FaHeart } from "react-icons/fa6";
import { BsShare } from "react-icons/bs";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { Navigation } from "swiper/modules";
import "swiper/css/navigation";
import { useEffect, useMemo, useState } from "react";
import AddToCart from "../addToCart/AddToCart";
import { Link } from "react-router-dom";
import useCartStore from "@/store/cartSlice";
import useWishlistStore from "@/store/wishlist";

const Top = ({ product }) => {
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
    const productId = product?.id ?? product?._id;
    if (!productId) return;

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
      quantity: count,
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
    if (count < 10) {
      setCount(count + 1);
    }
  };

  return (
    <section className="mt-[100px] relative mb-6 lg:mt-[125px] lg:mb-25">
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
        <div className="flex flex-col xl:flex-row gap-y-8 xl:gap-x-15">
          {/* Left Side: Images */}
          <div className="flex flex-col-reverse xl:flex-row gap-2.5">
            {/* Thumbnail List */}
            <div className="flex xl:flex-col gap-2.5 overflow-x-auto lg:overflow-visible">
              {galleryImages?.map((img, index) => (
                <div
                  key={index}
                  className="min-w-[60px] w-[60px] h-[60px] sm:min-w-[70px] sm:w-[70px] sm:h-[70px] xl:w-[80px] xl:h-[80px] shrink-0"
                >
                  <Images imgSrc={img} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>

            {/* Main Slider */}
            <div className="w-full xl:w-[570px] relative group">
              <Swiper
                modules={[Navigation]}
                navigation={{
                  nextEl: ".button-next-custom",
                  prevEl: ".button-prev-custom",
                }}
                spaceBetween={10}
                slidesPerView={1}
                className="w-full h-auto"
              >
                {galleryImages?.map((img, index) => (
                  <SwiperSlide
                    key={index}
                    className="relative flex justify-center items-center bg-[#F5F5F5]"
                  >
                    <Images
                      imgSrc={img}
                      className="w-full h-auto object-contain"
                    />
                    <Images
                      imgSrc={zoomIcon}
                      className="absolute bottom-4 right-4 lg:bottom-7.5 lg:right-7.5 h-6 w-6 cursor-pointer"
                    />
                  </SwiperSlide>
                ))}
              </Swiper>

              {/* Slider Arrows */}
              <div className="button-prev-custom absolute left-2 xl:left-5 top-1/2 -translate-y-1/2 z-10 cursor-pointer bg-white/80 p-2 xl:p-4 rounded-full shadow-sm">
                <GrFormPrevious size={20} />
              </div>
              <div className="button-next-custom absolute right-2 xl:right-5 top-1/2 -translate-y-1/2 z-10 cursor-pointer bg-white/80 p-2 xl:p-4 rounded-full shadow-sm">
                <MdNavigateNext size={20} />
              </div>
            </div>
          </div>

          {/* Right Side: Product Details */}
          <div className="text-start px-4 md:px-20 lg:px-0">
            <div className="hidden xl:flex justify-between items-center mb-10">
              <h4 className="texts_14_medium text-head">
                {" "}
                <Link to={"/"}>HOME </Link>/ THE SHOP
              </h4>
              <div className="flex gap-x-6">
                <button className="flex items-center gap-x-1 texts_14_medium cursor-pointer text-head">
                  <GrFormPrevious /> PREV
                </button>
                <button className="flex items-center gap-x-1 texts_14_medium cursor-pointer text-head">
                  NEXT <MdNavigateNext />
                </button>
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
                    <button
                      type="button"
                      className="texts_13_regular text-head uppercase border-b border-head leading-4 whitespace-nowrap"
                    >
                      Size Guide
                    </button>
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
                className="h-12 lg:w-[280px] lg:h-[60px] bg-head text-white text-[12px] lg:texts_14_medium tracking-widest cursor-pointer uppercase px-10 lg:px-0"
                onClick={handleShow}
              >
                ADD TO CART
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
              <button className="text-head text-[13px] font-medium flex items-center gap-x-2 uppercase">
                <BsShare /> Share
              </button>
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
          </div>
        </div>
      </Container>
    </section>
  );
};

export default Top;
