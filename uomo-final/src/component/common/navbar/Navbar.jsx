"use client";

import React, { useEffect } from "react";
import NavbarLg from "./NavbarLg";
import NavbarMobile from "./NavbarMobile";
import { useLocation } from "react-router-dom";
import allImages from "@/helper/imagesProvider";
import useAuthStore from "@/store/authSlice";
import useCartStore from "@/store/cartSlice";

const Navbar = () => {
  // for locations
  const { pathname } = useLocation();
  const { user, accessToken } = useAuthStore();
  const syncCart = useCartStore((state) => state.syncCart);

  useEffect(() => {
    if (user && accessToken) {
      syncCart();
    }
  }, [user, accessToken, syncCart]);

  return (
    <div className="fixed top-0 left-0 w-full z-[800] ">
      <div
        className={`hidden lg:block ${
          pathname === "/404"
            ? "bg-white/10 backdrop-blur-md border-b border-white/20"
            : "bg-white shadow-[0_1px_5px_rgba(0,0,0,0.12)]"
        }`}
      >
        <NavbarLg />
      </div>
      <div
        className={`lg:hidden block bg-white shadow-[0_1px_5px_rgba(0,0,0,0.12)]`}
      >
        <NavbarMobile />
      </div>
    </div>
  );
};

export default Navbar;
