"use client";

import { logoutUser } from "@/api/apiInstans";
import NavTabs from "@/component/navtabs/NavTabs";
import AddToCart from "@/component/shopMain/addToCart/AddToCart";
import useAllCategories from "@/coustomHook/useAllCategories";
import useAllProduct from "@/coustomHook/useAllProduct";
import allIcons from "@/helper/iconProvider";
import allImages from "@/helper/imagesProvider";
import useAuthStore from "@/store/authSlice";
import useBrandItems from "@/store/Brand";
import useCartStore from "@/store/cartSlice";
import useCategory from "@/store/category";
import useColorFilter from "@/store/colorFilter";
import usePriceValue from "@/store/PriceRanger";
import useSearchingItems from "@/store/searchingItems";
import useSizeFilter from "@/store/sizeFilter";
import useSubcategoryFilter from "@/store/subcategoryFilter";
import useWishlistStore from "@/store/wishlist";
import { useMemo, useState } from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaPinterestP,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";
import { FaRegUser } from "react-icons/fa6";
import { GoSearch } from "react-icons/go";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { IoMdClose } from "react-icons/io";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Container from "../Container";
import Images from "../Images";
import SearchOverlay from "../search/SearchOverlay";

const getLabel = (value) => {
  if (typeof value === "string") {
    return value.trim();
  }

  if (value && typeof value === "object") {
    return String(value.name || value.title || value.label || "").trim();
  }

  return "";
};

const uniqueValues = (items) =>
  items.filter(
    (value, index, array) => value && array.indexOf(value) === index,
  );

const isPathMatched = (pathname, path) => {
  if (!path || path === "#") {
    return false;
  }

  if (path === "/") {
    return pathname === "/";
  }

  return pathname === path || pathname.startsWith(`${path}/`);
};

const isNavItemActive = (pathname, item) => {
  if (item.label === "SHOP") {
    return ["/shop", "/shop-single"].some((path) =>
      isPathMatched(pathname, path),
    );
  }

  if (item.hasDropdown && Array.isArray(item.dropdownData)) {
    return item.dropdownData.some((entry) =>
      isPathMatched(pathname, entry.link),
    );
  }

  return isPathMatched(pathname, item.path);
};

const socialIcons = [
  { id: 1, icon: FaFacebookF, link: "https://www.facebook.com" },
  { id: 2, icon: FaTwitter, link: "https://www.twitter.com" },
  { id: 3, icon: FaInstagram, link: "https://www.instagram.com" },
  { id: 4, icon: FaYoutube, link: "https://www.youtube.com" },
  { id: 5, icon: FaPinterestP, link: "https://www.pinterest.com" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Shared UI pieces
// ─────────────────────────────────────────────────────────────────────────────

const DrawerHeader = ({ onClose, navLogo, cartBadge, onCartClick }) => (
  <div className="flex items-center justify-between px-5 py-4 border-b border-footer">
    <button onClick={onClose} className="text-[22px] text-head cursor-pointer">
      <IoMdClose />
    </button>
    <Images
      imgAlt="mobile-nav"
      imgSrc={navLogo}
      className="w-[111px] h-[27px]"
    />
    <button onClick={onCartClick} className="relative cursor-pointer pr-[10px]">
      <span className="text-[23px] text-head">
        <HiOutlineShoppingBag />
      </span>
      <span className="absolute bg-third w-[17px] h-[17px] flex items-center justify-center text-[10px] font-medium text-white rounded-full bottom-[-5px] right-[2px]">
        {cartBadge}
      </span>
    </button>
  </div>
);

const DrawerFooter = () => {
  const { user, clearAuth, isLoggedIn } = useAuthStore();
  const resetCart = useCartStore((state) => state.resetCart);
  const loggedIn = isLoggedIn();

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (e) {
      // ignore
    }
    clearAuth();
    resetCart();
  };

  return (
    <div className="px-5 pt-[29px] pb-5 border-t border-footer">
      <div className="flex items-center gap-[10px] mb-4 ">
        <FaRegUser className="text-[16px] text-head" />
        {loggedIn ? (
          <div className="flex items-center justify-between flex-1">
            <Link
              to="/dashboard"
              className="texts_14_medium text-head tracking-[0.5px] hover:text-third"
            >
              {user?.name}
            </Link>
            <button
              onClick={handleLogout}
              className="texts_13_regular text-second hover:text-third cursor-pointer"
            >
              LOG OUT
            </button>
          </div>
        ) : (
          <Link
            to="/login-register"
            className="texts_14_medium text-head tracking-[0.5px]"
          >
            MY ACCOUNT
          </Link>
        )}
      </div>
      <div className="flex items-center mb-[10px]">
        <span className="texts_14_regular text-second w-[80px] shrink-0">
          Language
        </span>
        <span className="texts_13_regular text-head flex items-center gap-1">
          United Kingdom | English <span className="text-[10px]">▼</span>
        </span>
      </div>
      <div className="flex items-center mb-4">
        <span className="texts_13_regular text-second w-[80px] shrink-0">
          Currency
        </span>
        <span className="texts_13_regular text-head flex items-center gap-1">
          ৳ BDT <span className="text-[10px]">▼</span>
        </span>
      </div>
      <div className="flex items-center gap-8">
        {socialIcons.map((s) => (
          <Link
            key={s.id}
            to={s.link}
            className="text-[15px] text-head hover:text-second transition-colors"
          >
            <s.icon />
          </Link>
        ))}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// NavbarMobile
// ─────────────────────────────────────────────────────────────────────────────

const NavbarMobile = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { navIconItems } = allIcons;
  const { navLogo } = allImages;
  const { data: allCategoryData, isLoading: isCategoriesLoading } =
    useAllCategories();
  const { data: allProductData, isLoading: isProductsLoading } =
    useAllProduct();
  const cartItems = useCartStore((state) => state.cartItems);
  const cartCount = cartItems.reduce(
    (total, item) => total + (item.quantity || 1),
    0,
  );
  const wishlistItems = useWishlistStore((state) => state.wishlistItems);
  const wishlistCount = wishlistItems.length;
  const setSearchingValue = useSearchingItems(
    (state) => state.setSearchingValue,
  );
  const setMaxValue = usePriceValue((state) => state.setMaxValue);
  const setBrandValue = useBrandItems((state) => state.setBrandValue);
  const setCategoryItem = useCategory((state) => state.setCategoryItem);
  const clearCategories = useCategory((state) => state.clearCategories);
  const clearColors = useColorFilter((state) => state.clearColors);
  const clearSizes = useSizeFilter((state) => state.clearSizes);
  const clearSubcategories = useSubcategoryFilter(
    (state) => state.clearSubcategories,
  );
  const setSelectedSubcategories = useSubcategoryFilter(
    (state) => state.setSelectedSubcategories,
  );

  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [panel, setPanel] = useState("main");
  const [isCartOpen, setIsCartOpen] = useState(false); // Cart state
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // JOURNAL state
  const [activeMegaItem, setActiveMegaItem] = useState(null);

  // SIMPLE state
  const [activeSimpleNav, setActiveSimpleNav] = useState(null);

  const categoryOptions = useMemo(() => {
    if (Array.isArray(allCategoryData) && allCategoryData.length > 0) {
      return uniqueValues(allCategoryData.map((item) => getLabel(item?.title)));
    }

    if (!Array.isArray(allProductData)) {
      return [];
    }

    return uniqueValues(allProductData.map((item) => getLabel(item?.category)));
  }, [allCategoryData, allProductData]);

  const subcategoryOptions = useMemo(() => {
    if (!Array.isArray(allProductData)) {
      return [];
    }

    return uniqueValues(
      allProductData.map((item) => getLabel(item?.subcategory)),
    );
  }, [allProductData]);

  const isShopLinksLoading = isCategoriesLoading || isProductsLoading;

  const resetDrawerState = () => {
    setPanel("main");
    setActiveSimpleNav(null);
    setActiveMegaItem(null);
  };

  const resetShopFilters = () => {
    setSearchingValue("");
    setMaxValue(1000000);
    setBrandValue([]);
    clearCategories();
    setCategoryItem("");
    clearSubcategories();
    clearColors();
    clearSizes();
  };

  // ── Panel position helper ──────────────────────────────────────────────────
  const pos = (target) => {
    if (panel === target) return "translate-x-0";

    const rightOf = {
      main: ["shop", "journal", "simple"],
      shop: [],
      journal: [],
      simple: [],
    };

    if (rightOf[panel]?.includes(target)) return "translate-x-full";
    return "-translate-x-full";
  };

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleOpen = () => {
    setIsOpen(true);
    resetDrawerState();
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      resetDrawerState();
    }, 310);
  };

  const handleFilterClose = () => {
    setIsFilterOpen(false);
  };

  // Cart handlers
  const handleCartOpen = () => {
    setIsCartOpen(true);
  };

  const handleCartClose = () => {
    setIsCartOpen(false);
  };

  const handleFilterOpen = () => {
    setIsOpen(false);
    resetDrawerState();
    setIsFilterOpen(true);
  };

  const handleAllProductsClick = () => {
    resetShopFilters();
    handleClose();
    navigate("/shop");
  };

  const handleCategorySelect = (category) => {
    resetShopFilters();
    setCategoryItem(category);
    handleClose();
    navigate("/shop");
  };

  const handleSubcategorySelect = (subcategory) => {
    resetShopFilters();
    setSelectedSubcategories([subcategory]);
    handleClose();
    navigate("/shop");
  };

  const handleNavItemClick = (item) => {
    if (item.label === "SHOP") {
      setPanel("shop");
    } else if (item.hasMegaMenu && item.megaMenuData) {
      setActiveMegaItem(item);
      setPanel("journal");
    } else if (item.hasDropdown) {
      setActiveSimpleNav(item);
      setPanel("simple");
    }
    // direct route items (HOME, COLLECTION, LOOKBOOK) — handled by Link below
  };

  const handleBack = () => {
    if (panel === "shop" || panel === "journal" || panel === "simple")
      setPanel("main");
  };

  // ── Helper: is this item a direct link (no sub-panel needed)? ──────────────
  const isDirectLink = (item) =>
    !item.hasDropdown && !item.hasMegaMenu && item.path;

  return (
    <>
      {/* ── Top Nav Bar ────────────────────────────────────────────────── */}
      <nav className="py-[21px]">
        <Container>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-[28px] w-[28px] items-center justify-center text-[22px] text-head cursor-pointer"
              aria-label="Search products"
            >
              <GoSearch />
            </button>
            <Images
              imgAlt="mobile-nav"
              imgSrc={navLogo}
              className="w-[111px] h-[27px]"
            />
            <div className="flex items-center gap-3">
              <Link
                to="/dashboard/wishlist"
                className="relative cursor-pointer pr-[10px]"
              >
                <span className="text-[24px] text-head">
                  {navIconItems[2].icon}
                </span>
                {wishlistCount > 0 && (
                  <span className="absolute bg-third w-[18px] h-[18px] flex items-center justify-center text-[11px] font-medium text-white rounded-full bottom-[-6px] right-[2px]">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <button
                onClick={handleCartOpen}
                className="relative cursor-pointer pr-[10px]"
              >
                <span className="text-[26px] text-head">
                  {navIconItems[3].icon}
                </span>
                <span className="absolute bg-third w-[18px] h-[18px] flex items-center justify-center text-[11px] font-medium text-white rounded-full bottom-[-6px] right-[2px]">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>
        </Container>
      </nav>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* ── Cart Backdrop ───────────────────────────────────────────────────── */}
      <div
        onClick={handleCartClose}
        className={`fixed inset-0 bg-black/30 z-[1000] transition-opacity duration-300 ${
          isCartOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* ── Cart Drawer (Right Side) ─────────────────────────────────────────────────────── */}
      <div
        className={`fixed top-0 right-0 h-full bg-white z-[1001] transition-transform duration-300 ease-in-out ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <AddToCart unMount={handleCartClose} />
      </div>

      {isFilterOpen && <NavTabs unMount={handleFilterClose} mobile />}
    </>
  );
};

export default NavbarMobile;
