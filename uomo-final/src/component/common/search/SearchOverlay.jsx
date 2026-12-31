"use client";

import { useDeferredValue, useState } from "react";
import { FiClock, FiSearch, FiX } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import Images from "@/component/common/Images";
import Price from "@/component/common/Price";
import Sheet from "@/component/common/Sheet";
import useAllProduct from "@/coustomHook/useAllProduct";
import { categoryPath, productPath, shopPath } from "@/lib/product";
import { useCategoryTree } from "@/lib/settingsContext";
import useUiStore from "@/store/ui";

const RECENT_KEY = "uomo-recent-searches";

const readRecent = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(saved) ? saved.slice(0, 5) : [];
  } catch {
    return [];
  }
};

const saveRecent = (terms) => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(terms));
  } catch {
    // Recent searches are a convenience; the search works without them
  }
};

// The start of the name counts most, then a word in it, then brand or category
const score = (product, term) => {
  const title = product.title.toLowerCase();
  if (title.startsWith(term)) return 5;
  if (title.includes(` ${term}`)) return 4;
  if (title.includes(term)) return 3;
  const rest = [product.brand, product.category, product.subcategory]
    .concat(product.tags)
    .join(" ")
    .toLowerCase();
  return term.split(/\s+/).every((word) => `${title} ${rest}`.includes(word))
    ? 1
    : 0;
};

const headingClass = "pb-3 texts_14_medium text-second";

const Categories = ({ items, onNavigate }) =>
  items.length > 0 && (
    <section>
      <h3 className={headingClass}>Categories</h3>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item._id}>
            <Link
              to={categoryPath(item)}
              onClick={onNavigate}
              className="block border border-footer px-4 py-2 texts_14_regular text-head hover:border-head"
            >
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );

const SearchOverlay = () => {
  const navigate = useNavigate();
  const closeSearch = useUiStore((state) => state.closeSearch);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState(readRecent);
  const term = useDeferredValue(query).trim().toLowerCase();
  const { data: products = [], isLoading, isError } = useAllProduct();
  const categories = useCategoryTree();

  const matches = term
    ? products
        .map((product) => ({ product, rank: score(product, term) }))
        .filter(({ rank }) => rank > 0)
        .sort((a, b) => b.rank - a.rank)
        .map(({ product }) => product)
    : [];
  const matchingCategories = term
    ? categories.filter(({ title }) => title.toLowerCase().includes(term))
    : categories;

  const remember = (value) => {
    const next = [
      value,
      ...recent.filter((item) => item.toLowerCase() !== value.toLowerCase()),
    ].slice(0, 5);
    setRecent(next);
    saveRecent(next);
  };

  const searchFor = (value) => {
    remember(value);
    closeSearch();
    navigate(shopPath({ search: value }));
  };

  const shown = term ? matches.slice(0, 6) : products.slice(0, 4);

  return (
    <Sheet
      open
      onClose={closeSearch}
      title="Search"
      side="center"
      className="lg:w-[720px]"
    >
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim()) searchFor(query.trim());
        }}
        className="sticky top-0 z-10 flex items-center gap-3 border-b border-footer bg-white px-6"
      >
        <FiSearch size={20} className="shrink-0 text-second" />
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search products"
          placeholder="Product, brand or category"
          autoComplete="off"
          enterKeyHint="search"
          className="h-16 min-w-0 flex-1 text-[18px] text-head outline-none placeholder:text-second"
        />
        <button type="submit" className="texts_14_medium uppercase text-head">
          Search
        </button>
      </form>

      <div className="space-y-8 p-6">
        {!term && recent.length > 0 && (
          <section>
            <div className="flex justify-between">
              <h3 className={headingClass}>Recent searches</h3>
              <button
                type="button"
                onClick={() => {
                  setRecent([]);
                  saveRecent([]);
                }}
                className="self-start texts_14_regular text-second hover:text-head"
              >
                Clear
              </button>
            </div>
            <ul>
              {recent.map((item) => (
                <li key={item} className="flex items-center">
                  <button
                    type="button"
                    onClick={() => searchFor(item)}
                    className="flex flex-1 items-center gap-3 py-2 text-left texts_16_regular text-head"
                  >
                    <FiClock size={16} className="text-second" />
                    {item}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item}`}
                    onClick={() => {
                      const next = recent.filter((other) => other !== item);
                      setRecent(next);
                      saveRecent(next);
                    }}
                    className="flex h-10 w-10 items-center justify-center text-second hover:text-head"
                  >
                    <FiX size={16} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p role="status" className="sr-only">
          {term && !isLoading && `${matches.length} products found`}
        </p>

        {isError && (
          <p className="texts_16_regular text-second">
            Products could not be loaded. Please try again.
          </p>
        )}

        {term && !isLoading && !isError && matches.length === 0 && (
          <div>
            <p className="texts_18_medium text-head">
              Nothing found for “{query.trim()}”
            </p>
            <p className="pt-1 texts_16_regular text-second">
              Check the spelling, or try a broader word.
            </p>
          </div>
        )}

        {shown.length > 0 && (
          <section>
            <h3 className={headingClass}>{term ? "Products" : "New in"}</h3>
            <ul className="grid gap-4 sm:grid-cols-2">
              {shown.map((product) => (
                <li key={product.id}>
                  <Link
                    to={productPath(product)}
                    onClick={() => {
                      if (query.trim()) remember(query.trim());
                      closeSearch();
                    }}
                    className="flex gap-4 hover:text-red"
                  >
                    <Images
                      imgSrc={product.thumbnail}
                      sizes="72px"
                      className="h-[90px] w-[72px] shrink-0 bg-secondbg object-cover object-top"
                    />
                    <span className="min-w-0 self-center">
                      <span className="line-clamp-2 texts_16_regular">
                        {product.title}
                      </span>
                      <Price product={product} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {term && matches.length > shown.length && (
              <button
                type="button"
                onClick={() => searchFor(query.trim())}
                className="btn btn-outline mt-6 w-full"
              >
                See all {matches.length} products
              </button>
            )}
          </section>
        )}

        <Categories items={matchingCategories} onNavigate={closeSearch} />
      </div>
    </Sheet>
  );
};

export default SearchOverlay;
