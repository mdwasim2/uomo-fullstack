"use client";

import { FiChevronDown } from "react-icons/fi";
import { Link } from "react-router-dom";
import Sheet from "@/component/common/Sheet";
import SocialLinks from "@/component/common/SocialLinks";
import useHydrated from "@/coustomHook/useHydrated";
import { categoryPath } from "@/lib/product";
import { useCategoryTree, useSettings } from "@/lib/settingsContext";
import useAuthStore, { selectIsLoggedIn } from "@/store/authSlice";

const rowClass = "block flex-1 py-4 texts_16_medium text-head";

const Expandable = ({ label, url, links, onNavigate }) => (
  <details className="group border-b border-footer">
    <summary className="flex list-none items-center justify-between py-4 texts_16_medium text-head [&::-webkit-details-marker]:hidden">
      {label}
      <FiChevronDown
        size={18}
        className="transition-transform group-open:rotate-180"
      />
    </summary>
    <ul className="pb-4">
      <li>
        <Link
          to={url}
          onClick={onNavigate}
          className="block py-2 texts_16_regular text-second"
        >
          View all
        </Link>
      </li>
      {links.map((link) => (
        <li key={link.url + link.label}>
          <Link
            to={link.url}
            onClick={onNavigate}
            className="block py-2 texts_16_regular text-second"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  </details>
);

const MobileMenu = ({ open, onClose }) => {
  const { header, store } = useSettings();
  const categories = useCategoryTree();
  const isLoggedIn = useAuthStore(selectIsLoggedIn);
  const isHydrated = useHydrated();

  return (
    <Sheet open={open} onClose={onClose} title="Menu" side="left">
      <nav aria-label="Mobile" className="px-6 pb-8">
        {header.menu.map((item) => {
          const links = [
            ...(item.showCategories
              ? categories.map((category) => ({
                  label: category.title,
                  url: categoryPath(category),
                }))
              : []),
            ...(item.children || []),
          ];
          return links.length ? (
            <Expandable
              key={item.label + item.url}
              label={item.label}
              url={item.url}
              links={links}
              onNavigate={onClose}
            />
          ) : (
            <Link
              key={item.label + item.url}
              to={item.url}
              onClick={onClose}
              className={`border-b border-footer ${rowClass}`}
            >
              {item.label}
            </Link>
          );
        })}
        <div className="pt-6">
          {[
            isHydrated && isLoggedIn
              ? ["My account", "/dashboard"]
              : ["Log in or register", "/login-register"],
            ...(header.showWishlist
              ? [["Wishlist", "/dashboard/wishlist"]]
              : []),
            ["Track an order", "/cart/order-tracking"],
            ["Find a store", "/store-locator"],
          ].map(([label, url]) => (
            <Link
              key={url}
              to={url}
              onClick={onClose}
              className="block py-2 texts_16_regular text-head"
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="pt-6 text-second">
          {store.phone && (
            <a href={`tel:${store.phone}`} className="block pb-4">
              {store.phone}
            </a>
          )}
          <SocialLinks />
        </div>
      </nav>
    </Sheet>
  );
};

export default MobileMenu;
