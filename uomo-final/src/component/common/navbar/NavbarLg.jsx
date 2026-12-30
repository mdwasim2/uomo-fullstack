"use client";

import React, { useEffect, useMemo, useState } from "react";
import Container from "../Container";
import allImages from "@/helper/imagesProvider";
import Images from "../Images";
import { navItems } from "@/helper/projectArrayObj";
import { Link, useLocation, useNavigate } from "react-router-dom";
import allIcons from "@/helper/iconProvider";
import NavDownImg from "@/assets/images/nav-dropImage.png";
import Button from "../Button";
import Login from "../../auth/Login";
import AddToCart from "../../shopMain/addToCart/AddToCart";
import SearchOverlay from "../search/SearchOverlay";
import useAllCategories from "@/coustomHook/useAllCategories";
import useAllProduct from "@/coustomHook/useAllProduct";
import useCategory from "@/store/category";
import useSubcategoryFilter from "@/store/subcategoryFilter";
import useCartStore from "@/store/cartSlice";
import useAuthStore from "@/store/authSlice";
import useWishlistStore from "@/store/wishlist";
import { logoutUser } from "@/api/apiInstans";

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

const HoverFilterList = ({ items, activeItems, onToggle, compact = false }) => {
  if (!items.length) {
    return <p className="texts_14_regular text-second">No data found</p>;
  }

  return (
    <div className={`flex flex-col ${compact ? "gap-2.5" : "gap-3"}`}>
      {items.map((item) => {
        const isActive = activeItems.includes(item);

        return (
          <button
            key={item}
            type="button"
            onClick={() => onToggle(item)}
            className={`w-fit text-left texts_14_regular transition-colors cursor-pointer ${
              isActive ? "text-head font-medium" : "text-second hover:text-head"
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
};

const NavbarLg = () => {
  // for navigate
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // for handle event and manage state by justand & useState
  const { data: allCategoryData, isLoading: isCategoriesLoading } =
    useAllCategories();
  const { data: allProductData, isLoading: isProductsLoading } =
    useAllProduct();
  const selectedCategories = useCategory((state) => state.categories);
  const toggleCategory = useCategory((state) => state.toggleCategory);
  const clearCategories = useCategory((state) => state.clearCategories);
  const selectedSubcategories = useSubcategoryFilter(
    (state) => state.selectedSubcategories,
  );
  const toggleSubcategory = useSubcategoryFilter(
    (state) => state.toggleSubcategory,
  );
  const clearSubcategories = useSubcategoryFilter(
    (state) => state.clearSubcategories,
  );
  const cartItems = useCartStore((state) => state.cartItems);
  const resetCart = useCartStore((state) => state.resetCart);
  const cartCount = cartItems.reduce(
    (total, item) => total + (item.quantity || 1),
    0,
  );
  const wishlistItems = useWishlistStore((state) => state.wishlistItems);
  const wishlistCount = wishlistItems.length;
  const { user, clearAuth, isLoggedIn } = useAuthStore();
  const loggedIn = isLoggedIn();

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // ignore
    }
    clearAuth();
    resetCart();
    setIsOpen(null);
  };

  const [searchOpen, setSearchOpen] = useState(false);

  // Ctrl/Cmd+K or "/" opens search from anywhere (ignored while typing in a field)
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      const typing =
        tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // for icon and images
  const { navLogo } = allImages;
  const { navIconItems } = allIcons;

  // for manage state

  const [hoverItems, setHoverITems] = useState(null);
  const [open, setIsOpen] = useState(null);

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

  const isShopFiltersLoading = isCategoriesLoading || isProductsLoading;

  //  for handle evetnt

  const handleclicked = (id) => {
    setIsOpen((prev) => (prev === id ? null : id));
  };

  const handleUnMount = (value) => {
    setIsOpen(value);
  };

  const handleApplyShopFilters = () => {
    setHoverITems(null);
    navigate("/shop");
  };

  const handleResetShopFilters = () => {
    clearCategories();
    clearSubcategories();
  };

  return (
    <nav className="pt-7.25 pb-4.75 relative ">
      <Container>
        <div className="flex justify-between">
          <div className="flex  items-center  gap-x-14 ">
            <Link to={"/"}>
              {" "}
              <Images
                imgSrc={navLogo}
                imgAlt={navLogo}
                className={"w-27.75 h-6.75"}
              />
            </Link>
            <ul className=" flex gap-x-9.25 ">
              {navItems.map((items, index) => {
                const isActive = isNavItemActive(pathname, items);

                return (
                  <li
                    key={index}
                    onMouseEnter={() => setHoverITems(items.label)}
                    onMouseLeave={() => setHoverITems(null)}
                    className=""
                  >
                    <Link
                      to={items.path}
                      className={`texts_14_medium relative after:absolute after:content-[''] after:h-[2px] after:bg-head after:bottom-4.75 after:left-0 after:duration-500 after:ease-in-out pb-6 ${
                        isActive
                          ? "text-head after:w-[60%]"
                          : "text-head after:w-[0%] hover:after:w-[60%]"
                      }`}
                    >
                      {items.label}
                    </Link>

                    {/* for shop */}
                    {items.hasMegaMenu &&
                      hoverItems === items.label &&
                      hoverItems === "SHOP" && (
                        <div
                          className="absolute left-0 top-full w-full bg-white shadow-[0_10px_25px_-10px_rgba(0,0,0,0.18)]"
                          onMouseEnter={() => setHoverITems(items.label)}
                          onMouseLeave={() => setHoverITems(null)}
                        >
                          <Container>
                            <div className="grid grid-cols-12 gap-10 border-t border-footer pt-10 pb-11">
                              <div className="col-span-7">
                                <div className="flex items-start justify-between gap-6">
                                  <div>
                                    <p className="texts_14_medium text-second uppercase tracking-[0.16em]">
                                      Category
                                    </p>
                                    <div className="mt-4 min-h-[180px]">
                                      {isShopFiltersLoading ? (
                                        <div className="space-y-3">
                                          {Array.from({ length: 5 }).map(
                                            (_, index) => (
                                              <div
                                                key={`desktop-shop-category-${index}`}
                                                className="h-5 w-36 animate-pulse rounded bg-gray-200/80"
                                              />
                                            ),
                                          )}
                                        </div>
                                      ) : (
                                        <HoverFilterList
                                          items={categoryOptions}
                                          activeItems={selectedCategories}
                                          onToggle={toggleCategory}
                                        />
                                      )}
                                    </div>
                                  </div>

                                  <div>
                                    <p className="texts_14_medium text-second uppercase tracking-[0.16em]">
                                      Subcategory
                                    </p>
                                    <div className="mt-4 min-h-[180px]">
                                      {isShopFiltersLoading ? (
                                        <div className="space-y-3">
                                          {Array.from({ length: 6 }).map(
                                            (_, index) => (
                                              <div
                                                key={`desktop-shop-subcategory-${index}`}
                                                className="h-5 w-44 animate-pulse rounded bg-gray-200/80"
                                              />
                                            ),
                                          )}
                                        </div>
                                      ) : (
                                        <HoverFilterList
                                          items={subcategoryOptions}
                                          activeItems={selectedSubcategories}
                                          onToggle={toggleSubcategory}
                                          compact
                                        />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="col-span-5 border-l border-footer pl-10">
                                <p className="texts_14_medium text-second uppercase tracking-[0.16em]">
                                  Shop Filters
                                </p>
                                <p className="mt-4 texts_14_regular text-second leading-6">
                                  Select category and subcategory filters, then
                                  open the shop page.
                                </p>

                                <div className="mt-6 flex flex-wrap gap-2">
                                  {selectedCategories.map((category) => (
                                    <span
                                      key={`selected-category-${category}`}
                                      className="border border-head px-3 py-1 texts_13_regular text-head"
                                    >
                                      {category}
                                    </span>
                                  ))}
                                  {selectedSubcategories.map((subcategory) => (
                                    <span
                                      key={`selected-subcategory-${subcategory}`}
                                      className="border border-footer px-3 py-1 texts_13_regular text-second"
                                    >
                                      {subcategory}
                                    </span>
                                  ))}
                                  {!selectedCategories.length &&
                                    !selectedSubcategories.length && (
                                      <span className="texts_14_regular text-second">
                                        No filters selected
                                      </span>
                                    )}
                                </div>

                                <div className="mt-8 flex items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={handleApplyShopFilters}
                                    className="bg-head px-6 py-3 texts_14_medium uppercase tracking-[0.12em] text-white cursor-pointer"
                                  >
                                    View Shop
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleResetShopFilters}
                                    className="border border-head px-6 py-3 texts_14_medium uppercase tracking-[0.12em] text-head cursor-pointer"
                                  >
                                    Reset
                                  </button>
                                </div>
                              </div>
                            </div>
                          </Container>
                        </div>
                      )}

                    {/* for layouts */}
                    {items.layoutGroups && hoverItems === items.label && (
                      <div className="absolute left-0 top-full w-full bg-white shadow-[0_10px_25px_-10px_rgba(0,0,0,0.18)]">
                        <Container>
                          <div className="grid max-h-[calc(100vh-110px)] grid-cols-12 gap-8 overflow-y-auto border-t border-footer py-9">
                            {items.layoutGroups.map((group) => (
                              <div
                                key={group.title}
                                className={
                                  group.title === "HOME"
                                    ? "col-span-5"
                                    : group.title === "BLOG"
                                      ? "col-span-2"
                                      : group.title === "SHOP"
                                        ? "col-span-3"
                                        : "col-span-2"
                                }
                              >
                                <p className="texts_14_medium text-second pb-3">
                                  {group.title}
                                </p>
                                <ul
                                  className={
                                    group.title === "HOME"
                                      ? "columns-3"
                                      : group.title === "SHOP"
                                        ? "columns-2"
                                        : ""
                                  }
                                >
                                  {group.links.map((entry) => (
                                    <li key={entry.link}>
                                      <Link
                                        to={entry.link}
                                        className="block py-1.5 texts_14_regular text-head hover:underline"
                                      >
                                        {entry.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </Container>
                      </div>
                    )}

                    {/* for journal */}

                    {items.hasMegaMenu &&
                      hoverItems === items.label &&
                      hoverItems === "JOURNAL" && (
                        <div className=" shadow-[0_10px_25px_-10px_rgba(0,0,0,0.18)]  bg-white absolute top-[102%]  w-[795px] left-1/2  translate-x-[-36%] pt-[40px] pb-[32px] px-[59px] grid grid-cols-3">
                          <div className=" ">
                            <p className="texts_14_medium text-second pb-3">
                              {items.megaMenuData[0]?.title}
                            </p>
                            <ul>
                              {items.megaMenuData[0]?.links.map(
                                (items, index) => {
                                  return (
                                    <li
                                      key={index}
                                      className="texts_14_regular text-head !leading-[35px] w-fit   relative  after:absolute after:content-[''] after:w-[0%] after:h-[2px] after:bg-head after:bottom-[5px] after:left-0 hover:after:w-[50%]  after:duration-500 after:ease-in-out"
                                    >
                                      <Link to={items.link}>{items.name}</Link>
                                    </li>
                                  );
                                },
                              )}
                            </ul>
                          </div>
                          <div className="flex justify-center">
                            <div className=" ">
                              <p className="texts_14_medium text-second pb-3">
                                {items.megaMenuData[1]?.title}
                              </p>
                              <ul>
                                {items.megaMenuData[1]?.links.map(
                                  (items, index) => {
                                    return (
                                      <li
                                        key={index}
                                        className="texts_14_regular text-head !leading-[35px] w-fit   relative  after:absolute after:content-[''] after:w-[0%] after:h-[2px] after:bg-head after:bottom-[5px] after:left-0 hover:after:w-[50%]  after:duration-500 after:ease-in-out"
                                      >
                                        <Link to={items.link}>
                                          {items.name}
                                        </Link>
                                      </li>
                                    );
                                  },
                                )}
                              </ul>
                            </div>
                          </div>
                          <div className="flex justify-end">
                            <div className=" ">
                              <p className="texts_14_medium text-second pb-3">
                                {items.megaMenuData[2]?.title}
                              </p>
                              <ul>
                                {items.megaMenuData[2]?.links.map(
                                  (items, index) => {
                                    return (
                                      <li
                                        key={index}
                                        className="texts_14_regular text-head !leading-[35px] w-fit   relative  after:absolute after:content-[''] after:w-[0%] after:h-[2px] after:bg-head after:bottom-[5px] after:left-0 hover:after:w-[50%]  after:duration-500 after:ease-in-out"
                                      >
                                        <Link to={items.link}>
                                          {items.name}
                                        </Link>
                                      </li>
                                    );
                                  },
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                    {/* for pages */}

                    {items.dropdownData &&
                      items.label === "PAGES" &&
                      hoverItems === "PAGES" && (
                        <div className=" shadow-[0_10px_25px_-10px_rgba(0,0,0,0.18)]  bg-white absolute top-[100%]  w-[260px] left-1/2  translate-x-[-50%]  pt-[23px] pb-[17px] px-[30px] ">
                          <div className=" ">
                            <ul>
                              {items.dropdownData?.map((items, index) => {
                                return (
                                  <li
                                    key={index}
                                    className="texts_14_regular text-head !leading-[35px] w-fit   relative  after:absolute after:content-[''] after:w-[0%] after:h-[2px] after:bg-head after:bottom-[5px] after:left-0 hover:after:w-[50%]  after:duration-500 after:ease-in-out"
                                  >
                                    <Link to={items.link}>{items.name}</Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      )}
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <ul className="flex gap-x-[30px] ">
              {navIconItems.map((items) => {
                const isActive = items.id === open;

                return items.name === "Cart" ? (
                  <li key={items.id} onClick={() => handleclicked(items.id)}>
                    <Link
                      to={items.link}
                      className=" relative text-[22px] text-head "
                    >
                      <span className="absolute bg-third  w-[19px] h-[19px] flex items-center justify-center text-xs font-medium text-white  rounded-full  bottom-[-10px] !right-[-8px]">
                        {cartCount}
                      </span>
                      {items.icon}
                    </Link>

                    {/* for cart */}
                    {isActive && items.name === "Cart" && (
                      <div
                        className="absolute z-[999] bg-[#22222258] h-screen w-full top-0 left-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="h-full absolute  right-0">
                          <AddToCart unMount={handleUnMount} />
                        </div>
                      </div>
                    )}
                  </li>
                ) : items.name === "Wishlist" ? (
                  <li key={items.id} onClick={() => handleclicked(items.id)}>
                    <Link
                      to={items.link}
                      className="relative text-[22px] text-head"
                    >
                      {wishlistCount > 0 && (
                        <span className="absolute bg-third w-[19px] h-[19px] flex items-center justify-center text-xs font-medium text-white rounded-full bottom-[-10px] !right-[-8px]">
                          {wishlistCount}
                        </span>
                      )}
                      {items.icon}
                    </Link>
                  </li>
                ) : items.name === "Search" ? (
                  <li key={items.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(null);
                        setSearchOpen(true);
                      }}
                      className="group flex items-center gap-2 text-[22px] text-head cursor-pointer"
                      aria-label="Search products (Ctrl+K)"
                      title="Search (Ctrl+K)"
                    >
                      {items.icon}
                    </button>
                  </li>
                ) : (
                  <li
                    key={items.id}
                    onClick={() => handleclicked(items.id)}
                    className={items.name === "Account" ? "relative" : ""}
                  >
                    <Link to={items.link} className="text-[22px] text-head">
                      {items.icon}
                    </Link>

                    {/* for login / account part */}

                    {isActive && items.name === "Account" && !loggedIn && (
                      <>
                        <div
                          className="fixed inset-0 z-[998] bg-[#22222258]"
                          onClick={() => setIsOpen(null)}
                        />
                        <div
                          className="fixed inset-y-0 right-0 z-[999] flex max-w-full"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Login unMount={handleUnMount} />
                        </div>
                      </>
                    )}

                    {isActive && items.name === "Account" && loggedIn && (
                      <>
                        <div
                          className="fixed inset-0 z-[998]"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(null);
                          }}
                        />
                        <div
                          className="absolute z-[999] top-[calc(100%+25px)] left-0 "
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="bg-white shadow-[0_4px_20px_rgba(0,0,0,0.12)] min-w-[220px] py-5 px-6">
                            <p className="texts_14_medium text-head mb-1">
                              {user?.name}
                            </p>
                            <p className="text-xs text-second mb-4">
                              {user?.email}
                            </p>
                            <hr className="border-footer mb-3" />
                            <ul className="flex flex-col gap-2">
                              <li>
                                <Link
                                  to="/dashboard"
                                  className="texts_14_regular text-head hover:text-third"
                                  onClick={() => setIsOpen(null)}
                                >
                                  My Account
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/dashboard/order"
                                  className="texts_14_regular text-head hover:text-third"
                                  onClick={() => setIsOpen(null)}
                                >
                                  Orders
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/dashboard/wishlist"
                                  className="texts_14_regular text-head hover:text-third"
                                  onClick={() => setIsOpen(null)}
                                >
                                  Wishlist
                                </Link>
                              </li>
                            </ul>
                            <hr className="border-footer my-3" />
                            <button
                              onClick={handleLogout}
                              className="texts_14_medium text-head hover:text-third cursor-pointer"
                            >
                              LOG OUT
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </nav>
  );
};

export default NavbarLg;
