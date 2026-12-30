"use client";

import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { HiOutlineHome, HiOutlineShoppingBag } from "react-icons/hi2";
import { FiUser } from "react-icons/fi";
import { LuStore } from "react-icons/lu";
import useCartStore from "@/store/cartSlice";
import useAuthStore from "@/store/authSlice";

const navItems = [
  {
    id: "home",
    label: "Home",
    to: "/",
    icon: HiOutlineHome,
    matchPaths: ["/"],
  },
  {
    id: "shop",
    label: "Shop",
    to: "/shop",
    icon: HiOutlineShoppingBag,
    matchPaths: ["/shop", "/shop-single"],
  },
  {
    id: "stores",
    label: "Stores",
    to: "/store-locator",
    icon: LuStore,
    matchPaths: ["/store-locator"],
  },
  {
    id: "account",
    label: "Account",
    to: "/login-register",
    authTo: "/dashboard",
    icon: FiUser,
    matchPaths: ["/dashboard", "/login-register"],
  },
];

const isPathActive = (pathname, matchPaths) =>
  matchPaths.some((path) => {
    if (path === "/") {
      return pathname === "/";
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  });

const BottomNavMobile = () => {
  const location = useLocation();
  const cartItems = useCartStore((state) => state.cartItems);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const cartCount = cartItems.reduce(
    (total, item) => total + (item.quantity || 1),
    0,
  );
  const loggedIn = isLoggedIn();

  const badgeMap = {
    cart: cartCount,
  };

  return (
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-[790] border-t border-black/8 bg-white/95 backdrop-blur-md shadow-[0_-10px_30px_rgba(34,34,34,0.08)]">
      <nav
        aria-label="Mobile bottom navigation"
        className="grid grid-cols-4 px-2 pb-[calc(8px+env(safe-area-inset-bottom))] pt-2"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const destination = item.authTo && loggedIn ? item.authTo : item.to;

          return (
            <NavLink key={item.id} to={destination} end={item.to === "/"}>
              {({ isActive }) => {
                const activeState =
                  isActive || isPathActive(location.pathname, item.matchPaths);
                const badgeCount = item.badgeKey ? badgeMap[item.badgeKey] : 0;

                return (
                  <span
                    className={`flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 transition-colors ${
                      activeState ? "text-head" : "text-second"
                    }`}
                  >
                    <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl">
                      <span
                        className={`absolute inset-0 rounded-2xl transition-all ${
                          activeState
                            ? "bg-[#F5F2EC] scale-100"
                            : "scale-90 bg-transparent"
                        }`}
                      />
                      <Icon className="relative text-[20px]" />
                      {badgeCount > 0 && (
                        <span className="absolute -right-1 top-0 flex min-w-[18px] items-center justify-center rounded-full bg-third px-1 text-[10px] font-medium leading-[18px] text-white">
                          {badgeCount > 99 ? "99+" : badgeCount}
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em]">
                      {item.label}
                    </span>
                  </span>
                );
              }}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default BottomNavMobile;
