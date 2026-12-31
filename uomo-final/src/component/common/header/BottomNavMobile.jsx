"use client";

import { FiGrid, FiHeart, FiHome, FiShoppingBag, FiUser } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";
import useHydrated from "@/coustomHook/useHydrated";
import useAuthStore, { selectIsLoggedIn } from "@/store/authSlice";
import { isCurrentPath } from "./paths";

const TABS = [
  ["Home", "/", FiHome],
  ["Shop", "/shop", FiShoppingBag],
  ["Categories", "/categories", FiGrid],
  ["Wishlist", "/dashboard/wishlist", FiHeart],
];

const BottomNavMobile = () => {
  const { pathname } = useLocation();
  const isLoggedIn = useAuthStore(selectIsLoggedIn);
  const isHydrated = useHydrated();
  const tabs = [
    ...TABS,
    [
      "Account",
      isHydrated && isLoggedIn ? "/dashboard" : "/login-register",
      FiUser,
    ],
  ];
  // The wishlist sits inside the account, so the longest match wins
  const current = tabs
    .map(([, url]) => url)
    .filter((url) => isCurrentPath(pathname, url))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <nav
      aria-label="Shortcuts"
      className="fixed inset-x-0 bottom-0 z-[790] grid grid-cols-5 border-t border-footer bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {tabs.map(([label, url, Icon]) => (
        <Link
          key={label}
          to={url}
          aria-current={url === current ? "page" : undefined}
          className={`flex h-16 flex-col items-center justify-center gap-1 ${url === current ? "text-head" : "text-second"}`}
        >
          <Icon size={20} strokeWidth={url === current ? 2.25 : 1.75} />
          <span className="text-[12px] font-medium leading-4">{label}</span>
        </Link>
      ))}
    </nav>
  );
};

export default BottomNavMobile;
