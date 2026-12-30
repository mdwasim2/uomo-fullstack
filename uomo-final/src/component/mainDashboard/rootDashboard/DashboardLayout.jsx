"use client";

import { Link, useLocation } from "react-router-dom";
import Container from "@/component/common/Container";
import EmptyState from "@/component/common/EmptyState";
import useHydrated from "@/coustomHook/useHydrated";
import useAuthStore, { selectIsLoggedIn } from "@/store/authSlice";
import DashborardItems from "../dashborarAllComponent/DashborardItems";

const DashboardLayout = ({ children }) => {
  const { pathname } = useLocation();
  const isHydrated = useHydrated();
  const isLoggedIn = useAuthStore(selectIsLoggedIn);
  // Visitors keep a wishlist on their device without an account
  const isOpenToGuests = pathname === "/dashboard/wishlist";

  return (
    <Container className="pb-16 pt-8 lg:pb-24 lg:pt-14">
      {!isHydrated ? (
        <div className="min-h-[480px]" />
      ) : isLoggedIn ? (
        <div className="grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-16">
          <DashborardItems />
          <div className="min-w-0">{children}</div>
        </div>
      ) : isOpenToGuests ? (
        <>
          {children}
          <p className="pt-10 texts_14_regular text-second">
            <Link
              to="/login-register?next=/dashboard/wishlist"
              className="underline underline-offset-4 hover:text-head"
            >
              Log in
            </Link>{" "}
            to keep your wishlist on every device
          </p>
        </>
      ) : (
        <>
          <h1 className="sr-only">My account</h1>
          <EmptyState
            title="Log in to see your account"
            text="Your orders, addresses and details are kept there."
            to={`/login-register?next=${pathname}`}
            action="Log in or register"
          />
        </>
      )}
    </Container>
  );
};

export default DashboardLayout;
