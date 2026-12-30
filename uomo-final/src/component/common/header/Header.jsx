"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  FiHeart,
  FiMenu,
  FiSearch,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import Container from "@/component/common/Container";
import Logo from "@/component/common/Logo";
import useHydrated from "@/coustomHook/useHydrated";
import { useSettings } from "@/lib/settingsContext";
import useAuthStore, { selectIsLoggedIn } from "@/store/authSlice";
import useCartStore, { selectCartCount } from "@/store/cartSlice";
import useUiStore from "@/store/ui";
import useWishlistStore from "@/store/wishlist";
import DesktopMenu from "./DesktopMenu";
import MobileMenu from "./MobileMenu";

const CartDrawer = dynamic(
  () => import("@/component/shopMain/addToCart/AddToCart"),
  { ssr: false },
);
const SearchOverlay = dynamic(
  () => import("@/component/common/search/SearchOverlay"),
  { ssr: false },
);

const iconClass =
  "relative flex h-10 w-10 items-center justify-center text-head hover:text-red";

const Count = ({ value }) =>
  value > 0 && (
    <span
      aria-hidden="true"
      className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-head px-1 text-[11px] font-medium leading-none text-white"
    >
      {value > 99 ? "99+" : value}
    </span>
  );

const Header = () => {
  const { header } = useSettings();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isCartOpen, isSearchOpen, openCart, openSearch } = useUiStore();
  const isHydrated = useHydrated();
  const savedLogin = useAuthStore(selectIsLoggedIn);
  const savedCartCount = useCartStore(selectCartCount);
  const savedWishCount = useWishlistStore(
    (state) => state.wishlistItems.length,
  );
  const isLoggedIn = isHydrated && savedLogin;
  const cartCount = isHydrated ? savedCartCount : 0;
  const wishCount = isHydrated ? savedWishCount : 0;

  // Bring back the saved cart and wishlist on a new visit
  useEffect(() => {
    useCartStore.getState().syncCart();
    useWishlistStore.getState().syncWishlist();
  }, []);

  // "/" and Ctrl+K open the search, except while typing
  useEffect(() => {
    if (!header.showSearch) return undefined;
    const handleKey = (event) => {
      const isTyping =
        /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName) ||
        event.target?.isContentEditable;
      const isShortcut =
        (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      if (isShortcut || (event.key === "/" && !isTyping)) {
        event.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [header.showSearch, openSearch]);

  return (
    <header
      className={`${header.sticky ? "sticky top-0" : "relative"} z-[800] border-b border-footer bg-white`}
    >
      <Container className="flex h-[68px] items-center gap-2 lg:h-[84px] lg:gap-12">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setIsMenuOpen(true)}
          className={`-ml-2.5 lg:hidden ${iconClass}`}
        >
          <FiMenu size={20} />
        </button>
        <Logo />
        <DesktopMenu menu={header.menu} />
        <div className="-mr-2.5 ml-auto flex items-center lg:gap-2">
          {header.showSearch && (
            <button
              type="button"
              aria-label="Search"
              onClick={openSearch}
              className={iconClass}
            >
              <FiSearch size={20} />
            </button>
          )}
          <Link
            to={isLoggedIn ? "/dashboard" : "/login-register"}
            aria-label={isLoggedIn ? "My account" : "Log in or register"}
            className={`max-lg:hidden ${iconClass}`}
          >
            <FiUser size={20} />
          </Link>
          {header.showWishlist && (
            <Link
              to="/dashboard/wishlist"
              aria-label={`Wishlist, ${wishCount} ${wishCount === 1 ? "item" : "items"}`}
              className={`max-sm:hidden ${iconClass}`}
            >
              <FiHeart size={20} />
              <Count value={wishCount} />
            </Link>
          )}
          <button
            type="button"
            aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            onClick={openCart}
            className={iconClass}
          >
            <FiShoppingBag size={20} />
            <Count value={cartCount} />
          </button>
        </div>
      </Container>

      <MobileMenu open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      {isCartOpen && <CartDrawer />}
      {isSearchOpen && <SearchOverlay />}
    </header>
  );
};

export default Header;
