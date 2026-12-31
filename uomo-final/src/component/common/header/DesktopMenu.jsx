"use client";

import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import { shopPath } from "@/lib/product";
import { useCategoryTree } from "@/lib/settingsContext";
import { isCurrentPath } from "./paths";

const CategoryPanel = ({ onNavigate }) => {
  const categories = useCategoryTree();
  const pictured = categories.filter((item) => item.image).slice(0, 2);

  return (
    <div className="absolute inset-x-0 top-full border-t border-footer bg-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.18)]">
      <Container className="flex max-h-[calc(100dvh-140px)] gap-12 overflow-y-auto py-10">
        <ul className="grid flex-1 grid-cols-3 gap-x-8 gap-y-8 xl:grid-cols-4">
          {categories.map((category) => (
            <li key={category._id}>
              <Link
                to={shopPath({ category: category.title })}
                onClick={onNavigate}
                className="link_underline texts_16_medium text-head"
              >
                {category.title}
              </Link>
              <ul className="pt-3">
                {category.children.map((title) => (
                  <li key={title}>
                    <Link
                      to={shopPath({
                        category: category.title,
                        subcategory: title,
                      })}
                      onClick={onNavigate}
                      className="inline-block py-1 texts_14_regular text-second hover:text-head"
                    >
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
          <li>
            <Link
              to="/shop"
              onClick={onNavigate}
              className="link_underline texts_16_medium text-head"
            >
              Shop all
            </Link>
          </li>
          <li>
            <Link
              to="/shop?sale=true"
              onClick={onNavigate}
              className="link_underline texts_16_medium text-red"
            >
              On sale
            </Link>
          </li>
        </ul>
        <div className="flex shrink-0 gap-5">
          {pictured.map((category) => (
            <Link
              key={category._id}
              to={shopPath({ category: category.title })}
              onClick={onNavigate}
              tabIndex={-1}
              aria-hidden="true"
              className="group w-[200px]"
            >
              <Images
                imgSrc={category.image}
                sizes="200px"
                className="aspect-[4/5] w-full bg-secondbg object-cover object-top"
              />
              <span className="mt-3 block texts_14_medium text-head group-hover:text-red">
                {category.title}
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </div>
  );
};

const LinkPanel = ({ links, onNavigate }) => (
  <ul className="absolute left-[-24px] top-full min-w-[220px] border-t border-footer bg-white px-6 py-4 shadow-[0_12px_24px_-12px_rgba(0,0,0,0.18)]">
    {links.map((link) => (
      <li key={link.url + link.label}>
        <Link
          to={link.url}
          onClick={onNavigate}
          className="block py-1.5 texts_14_regular text-second hover:text-head"
        >
          {link.label}
        </Link>
      </li>
    ))}
  </ul>
);

const DesktopMenu = ({ menu }) => {
  const { pathname } = useLocation();
  const hasCategories = useCategoryTree().length > 0;
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);

  return (
    <nav aria-label="Main" className="hidden self-stretch lg:flex">
      <ul className="flex items-stretch gap-7 xl:gap-9">
        {menu.map((item, index) => {
          const showsCategories = item.showCategories && hasCategories;
          const hasPanel = showsCategories || item.children?.length > 0;
          const isOpen = open === index;

          return (
            <li
              key={item.label + item.url}
              // The category panel spans the header, so only the short
              // panels are placed against their own menu item
              className={`flex items-center ${showsCategories ? "" : "relative"}`}
              onMouseEnter={() => setOpen(hasPanel ? index : null)}
              onMouseLeave={close}
              onKeyDown={(event) => event.key === "Escape" && close()}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) close();
              }}
            >
              <Link
                to={item.url}
                onClick={close}
                aria-current={
                  isCurrentPath(pathname, item.url) ? "page" : undefined
                }
                className="link_underline whitespace-nowrap texts_14_medium uppercase text-head"
              >
                {item.label}
              </Link>
              {hasPanel && (
                <>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={`${item.label} menu`}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className="flex h-6 w-6 items-center justify-center text-head"
                  >
                    <FiChevronDown size={14} />
                  </button>
                  {isOpen &&
                    (showsCategories ? (
                      <CategoryPanel onNavigate={close} />
                    ) : (
                      <LinkPanel links={item.children} onNavigate={close} />
                    ))}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default DesktopMenu;
