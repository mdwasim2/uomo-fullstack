"use client";

import { FiX } from "react-icons/fi";
import { Link } from "react-router-dom";
import EmptyState from "@/component/common/EmptyState";
import Images from "@/component/common/Images";
import Price from "@/component/common/Price";
import { productPath } from "@/lib/product";
import useWishlistStore from "@/store/wishlist";
import PageTitle from "../PageTitle";

const DashboardWishlist = () => {
  const { wishlistItems, toggleWishlist } = useWishlistStore();

  return (
    <>
      <PageTitle title="Wishlist" />
      {wishlistItems.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          text="Press the heart on a product to keep it here."
          to="/shop"
          action="Shop all"
        />
      ) : (
        <ul className="grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-3 md:gap-x-7.5">
          {wishlistItems.map((item) => (
            <li key={item.id} className="relative">
              <Link to={productPath(item)} className="group block">
                <Images
                  imgSrc={item.thumbnail}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="aspect-[33/40] w-full bg-secondbg object-cover object-top"
                />
                <span className="block truncate pt-3 texts_14_regular text-second">
                  {item.category}
                </span>
                <span className="block truncate texts_16_regular text-head group-hover:text-red">
                  {item.title}
                </span>
                <Price product={item} />
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist(item)}
                aria-label={`Remove ${item.title} from wishlist`}
                className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center bg-white text-head hover:text-red"
              >
                <FiX size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export default DashboardWishlist;
