"use client";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { endSession } from "@/lib/session";

const ITEMS = [
  ["My account", "/dashboard"],
  ["Orders", "/dashboard/order"],
  ["Addresses", "/dashboard/address"],
  ["Account details", "/dashboard/account-details"],
  ["Wishlist", "/dashboard/wishlist"],
];

const linkClass =
  "block whitespace-nowrap border-b-2 py-2 texts_16_medium lg:w-fit";

const DashborardItems = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isCurrent = (path) =>
    path === "/dashboard" ? pathname === path : pathname.startsWith(path);

  return (
    <nav aria-label="Account" className="min-w-0">
      <ul className="-mx-[15px] flex gap-6 overflow-x-auto px-[15px] lg:mx-0 lg:block lg:space-y-2 lg:px-0">
        {ITEMS.map(([label, path]) => (
          <li key={path}>
            <Link
              to={path}
              aria-current={isCurrent(path) ? "page" : undefined}
              className={`${linkClass} ${isCurrent(path) ? "border-head text-head" : "border-transparent text-second hover:text-head"}`}
            >
              {label}
            </Link>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={async () => {
              await endSession();
              navigate("/");
            }}
            className={`${linkClass} border-transparent text-second hover:text-head`}
          >
            Log out
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default DashborardItems;
