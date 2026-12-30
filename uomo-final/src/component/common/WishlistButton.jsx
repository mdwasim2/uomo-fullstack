"use client";

import { FaHeart } from "react-icons/fa6";
import { FiHeart } from "react-icons/fi";
import useHydrated from "@/coustomHook/useHydrated";
import useWishlistStore from "@/store/wishlist";

const WishlistButton = ({ product, className = "", withLabel }) => {
  const isHydrated = useHydrated();
  const isSaved =
    useWishlistStore((state) =>
      state.wishlistItems.some(({ id }) => id === product.id),
    ) && isHydrated;
  const toggle = useWishlistStore((state) => state.toggleWishlist);
  const Icon = isSaved ? FaHeart : FiHeart;

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={withLabel ? undefined : `Save ${product.title}`}
      onClick={() => toggle(product)}
      className={`flex items-center justify-center gap-2 ${isSaved ? "text-red" : "text-head hover:text-red"} ${className}`}
    >
      <Icon size={18} />
      {withLabel && (isSaved ? "Saved" : "Add to wishlist")}
    </button>
  );
};

export default WishlistButton;
