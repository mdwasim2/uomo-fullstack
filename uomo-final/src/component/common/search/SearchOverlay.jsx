"use client";

import Images from "@/component/common/Images";
import useAllCategories from "@/coustomHook/useAllCategories";
import useAllProduct from "@/coustomHook/useAllProduct";
import useBrandItems from "@/store/Brand";
import useCategory from "@/store/category";
import useColorFilter from "@/store/colorFilter";
import usePriceValue from "@/store/PriceRanger";
import useSearchingItems from "@/store/searchingItems";
import useSizeFilter from "@/store/sizeFilter";
import useSubcategoryFilter from "@/store/subcategoryFilter";
import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { FiArrowUpRight, FiClock, FiSearch, FiX } from "react-icons/fi";
import { HiOutlineArrowLongRight } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";

const MotionDiv = motion.div;

const RECENT_KEY = "uomo-recent-searches";
const MAX_RECENT = 5;
const MAX_RESULTS = 6;

const readRecent = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
};

const writeRecent = (list) => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    // storage unavailable — recent searches just won't persist
  }
};

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .trim();

// Rank products: name prefix > word prefix > name contains > brand/category.
const scoreProduct = (product, q) => {
  const name = normalize(product?.title || product?.name);
  if (!name) return 0;
  if (name.startsWith(q)) return 100;
  if (name.split(/\s+/).some((word) => word.startsWith(q))) return 80;
  if (name.includes(q)) return 60;
  if (normalize(product?.brand).includes(q)) return 40;
  if (normalize(product?.category).includes(q)) return 30;
  return 0;
};

const Highlight = ({ text, query }) => {
  const source = String(text || "");
  const idx = query ? source.toLowerCase().indexOf(query) : -1;
  if (idx === -1) return source;
  return (
    <>
      {source.slice(0, idx)}
      <mark className="bg-transparent text-head font-semibold">
        {source.slice(idx, idx + query.length)}
      </mark>
      {source.slice(idx + query.length)}
    </>
  );
};

const formatPrice = (price) =>
  `BDT ${Number(price || 0).toLocaleString("en-US")}`;

const productHref = (product) =>
  `/shop-single/${product?.slug || product?.id || product?._id || ""}`;

// Mounted fresh on every open, so all state starts clean without reset effects.
const SearchPanel = ({ onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  // Highlighted row is tied to the query it was chosen for, so it resets when the query changes.
  const [active, setActive] = useState({ q: "", index: -1 });
  const [recent, setRecent] = useState(readRecent);

  const { data: products = [], isLoading: productsLoading } = useAllProduct();
  const { data: categories = [] } = useAllCategories();

  const setSearchingValue = useSearchingItems((s) => s.setSearchingValue);
  const setMaxValue = usePriceValue((s) => s.setMaxValue);
  const setBrandValue = useBrandItems((s) => s.setBrandValue);
  const setCategoryItem = useCategory((s) => s.setCategoryItem);
  const clearColors = useColorFilter((s) => s.clearColors);
  const clearSizes = useSizeFilter((s) => s.clearSizes);
  const clearSubcategories = useSubcategoryFilter((s) => s.clearSubcategories);

  // Focus the input and lock page scroll while open.
  useEffect(() => {
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 50);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 180);
    return () => clearTimeout(t);
  }, [query]);

  const q = normalize(debounced);

  const { results, totalMatches } = useMemo(() => {
    if (!q || !Array.isArray(products)) return { results: [], totalMatches: 0 };
    const ranked = products
      .map((product) => ({ product, score: scoreProduct(product, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);
    return {
      results: ranked.slice(0, MAX_RESULTS).map((entry) => entry.product),
      totalMatches: ranked.length,
    };
  }, [products, q]);

  const matchingCategories = useMemo(() => {
    const titles = (Array.isArray(categories) ? categories : [])
      .map((c) => String(c?.title || "").trim())
      .filter(Boolean);
    const unique = [...new Set(titles)];
    return q ? unique.filter((t) => normalize(t).includes(q)) : unique;
  }, [categories, q]);

  const trending = useMemo(
    () => (Array.isArray(products) ? products.slice(0, 4) : []),
    [products],
  );

  const activeIndex = active.q === q ? active.index : -1;
  const setActiveIndex = (updater) =>
    setActive((prev) => {
      const current = prev.q === q ? prev.index : -1;
      return {
        q,
        index: typeof updater === "function" ? updater(current) : updater,
      };
    });

  const rememberSearch = (term) => {
    const value = String(term || "").trim();
    if (!value) return;
    const next = [
      value,
      ...readRecent().filter((r) => normalize(r) !== normalize(value)),
    ].slice(0, MAX_RECENT);
    writeRecent(next);
    setRecent(next);
  };

  const resetShopFilters = () => {
    setMaxValue(1000000);
    setBrandValue([]);
    clearColors?.();
    clearSizes?.();
    clearSubcategories?.();
  };

  const goToShopSearch = (term) => {
    const value = String(term || "").trim();
    if (!value) return;
    rememberSearch(value);
    resetShopFilters();
    setCategoryItem("");
    setSearchingValue(value);
    onClose();
    navigate("/shop");
  };

  const goToCategory = (title) => {
    resetShopFilters();
    setSearchingValue("");
    setCategoryItem(title);
    onClose();
    navigate("/shop");
  };

  const goToProduct = (product) => {
    if (query.trim()) rememberSearch(query);
    onClose();
    navigate(productHref(product));
  };

  const removeRecent = (term) => {
    const next = recent.filter((r) => r !== term);
    writeRecent(next);
    setRecent(next);
  };

  const clearRecent = () => {
    writeRecent([]);
    setRecent([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (!results.length) {
      if (e.key === "Enter") goToShopSearch(query);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0) goToProduct(results[activeIndex]);
      else goToShopSearch(query);
    }
  };

  useEffect(() => {
    if (activeIndex < 0) return;
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const isTyping = query.trim() !== "" && normalize(query) !== q;
  const showEmptyState = !q;
  const showNoResults = q && !isTyping && results.length === 0;

  return (
    <MotionDiv
      className="fixed inset-0 z-[1000] flex items-start justify-center md:pt-[8vh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
    >
      <div
        className="absolute inset-0 bg-head/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <MotionDiv
        className="relative flex h-full w-full flex-col overflow-hidden bg-white md:h-auto md:max-h-[80vh] md:max-w-[760px] md:rounded-2xl md:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)]"
        initial={{ opacity: 0, y: -16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-footer px-4 py-3 md:px-6 md:py-4">
          <FiSearch className="shrink-0 text-[22px] text-second" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search products, brands…"
            className="h-11 min-w-0 flex-1 bg-transparent text-[16px] text-head outline-none placeholder:text-second md:text-[18px] [&::-webkit-search-cancel-button]:hidden"
            aria-label="Search products"
            aria-controls="search-results"
            aria-activedescendant={
              activeIndex >= 0 ? `search-result-${activeIndex}` : undefined
            }
            autoComplete="off"
            enterKeyHint="search"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-second transition hover:bg-gray-100 hover:text-head cursor-pointer"
              aria-label="Clear search"
            >
              <FiX className="text-[18px]" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md px-2 py-1 texts_14_medium text-second transition hover:text-head cursor-pointer md:border md:border-footer md:text-[12px]"
          >
            <span className="md:hidden">Cancel</span>
            <span className="hidden md:inline">ESC</span>
          </button>
        </div>

        {/* Body */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 md:px-6 md:py-5"
        >
          {showEmptyState && (
            <div className="space-y-7">
              {recent.length > 0 && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="texts_14_medium text-second tracking-wider">
                      RECENT SEARCHES
                    </h3>
                    <button
                      type="button"
                      onClick={clearRecent}
                      className="text-[13px] text-second underline-offset-2 hover:text-head hover:underline cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>
                  <ul className="space-y-1">
                    {recent.map((term) => (
                      <li key={term} className="group flex items-center">
                        <button
                          type="button"
                          onClick={() => setQuery(term)}
                          className="flex flex-1 items-center gap-3 rounded-lg px-2 py-2 text-left text-[15px] text-head transition hover:bg-gray-50 cursor-pointer"
                        >
                          <FiClock className="text-second" />
                          {term}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeRecent(term)}
                          className="rounded-full p-1.5 text-second opacity-60 transition hover:bg-gray-100 hover:text-head group-hover:opacity-100 cursor-pointer"
                          aria-label={`Remove ${term} from recent searches`}
                        >
                          <FiX />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {matchingCategories.length > 0 && (
                <section>
                  <h3 className="mb-3 texts_14_medium text-second tracking-wider">
                    SHOP BY CATEGORY
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {matchingCategories.map((title) => (
                      <button
                        key={title}
                        type="button"
                        onClick={() => goToCategory(title)}
                        className="rounded-full border border-footer px-4 py-2 text-[14px] text-head transition hover:border-head hover:bg-head hover:text-white cursor-pointer"
                      >
                        {title}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {trending.length > 0 && (
                <section>
                  <h3 className="mb-3 texts_14_medium text-second tracking-wider">
                    TRENDING NOW
                  </h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {trending.map((product) => (
                      <button
                        key={product?.id || product?._id}
                        type="button"
                        onClick={() => goToProduct(product)}
                        className="group text-left cursor-pointer"
                      >
                        <div className="aspect-[3/4] overflow-hidden rounded-lg bg-gray-100">
                          <Images
                            imgSrc={product?.thumbnail}
                            imgAlt={product?.title}
                            sizes="(min-width: 640px) 180px, 45vw"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-2 line-clamp-1 text-[14px] text-head">
                          {product?.title}
                        </p>
                        <p className="text-[13px] text-second">
                          {formatPrice(product?.price)}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {productsLoading && trending.length === 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="aspect-[3/4] animate-pulse rounded-lg bg-gray-100"
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {q && results.length > 0 && (
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="texts_14_medium text-second tracking-wider">
                  PRODUCTS
                </h3>
                <span className="text-[13px] text-second">
                  {totalMatches} {totalMatches === 1 ? "result" : "results"}
                </span>
              </div>
              <ul id="search-results" role="listbox" className="space-y-1">
                {results.map((product, index) => {
                  const active = index === activeIndex;
                  return (
                    <li
                      key={product?.id || product?._id || index}
                      id={`search-result-${index}`}
                      role="option"
                      aria-selected={active}
                      data-index={index}
                    >
                      <button
                        type="button"
                        onClick={() => goToProduct(product)}
                        onMouseEnter={() => setActiveIndex(index)}
                        className={`flex w-full items-center gap-4 rounded-xl p-2 text-left transition cursor-pointer ${
                          active ? "bg-gray-100" : "hover:bg-gray-50"
                        }`}
                      >
                        <div className="h-[72px] w-[56px] shrink-0 overflow-hidden rounded-md bg-gray-100">
                          <Images
                            imgSrc={product?.thumbnail}
                            imgAlt={product?.title}
                            sizes="56px"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-[15px] text-head/80">
                            <Highlight text={product?.title} query={q} />
                          </p>
                          <p className="mt-0.5 text-[13px] capitalize text-second">
                            {[product?.brand, product?.category]
                              .filter(Boolean)
                              .join(" · ")
                              .toLowerCase()}
                          </p>
                          <p className="mt-1 text-[14px] font-medium text-head">
                            {formatPrice(product?.price)}
                          </p>
                        </div>
                        <FiArrowUpRight
                          className={`shrink-0 text-[18px] transition ${
                            active ? "text-head" : "text-transparent"
                          }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {matchingCategories.length > 0 && (
                <div className="mt-5">
                  <h3 className="mb-3 texts_14_medium text-second tracking-wider">
                    CATEGORIES
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {matchingCategories.map((title) => (
                      <button
                        key={title}
                        type="button"
                        onClick={() => goToCategory(title)}
                        className="rounded-full border border-footer px-4 py-1.5 text-[14px] text-head transition hover:border-head hover:bg-head hover:text-white cursor-pointer"
                      >
                        {title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {showNoResults && (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                <FiSearch className="text-[24px] text-second" />
              </div>
              <p className="text-[17px] text-head">
                No results for “{debounced.trim()}”
              </p>
              <p className="mt-1 text-[14px] text-second">
                Check the spelling or try a more general term.
              </p>
              {categories.length > 0 && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {[...new Set(categories.map((c) => c?.title).filter(Boolean))]
                    .slice(0, 6)
                    .map((title) => (
                      <button
                        key={title}
                        type="button"
                        onClick={() => goToCategory(title)}
                        className="rounded-full border border-footer px-4 py-1.5 text-[14px] text-head transition hover:border-head hover:bg-head hover:text-white cursor-pointer"
                      >
                        {title}
                      </button>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer action */}
        {q && results.length > 0 && (
          <button
            type="button"
            onClick={() => goToShopSearch(query)}
            className="group flex w-full items-center justify-between border-t border-footer bg-gray-50 px-4 py-4 text-left transition hover:bg-head hover:text-white md:px-6 cursor-pointer"
          >
            <span className="texts_14_medium">
              SEE ALL {totalMatches} RESULTS FOR “{debounced.trim()}”
            </span>
            <HiOutlineArrowLongRight className="text-[22px] transition group-hover:translate-x-1" />
          </button>
        )}

        {/* Keyboard hints (desktop) */}
        <div className="hidden items-center gap-5 border-t border-footer px-6 py-2.5 text-[12px] text-second md:flex">
          <span>
            <kbd className="rounded border border-footer px-1.5 py-0.5">↑</kbd>{" "}
            <kbd className="rounded border border-footer px-1.5 py-0.5">↓</kbd>{" "}
            to navigate
          </span>
          <span>
            <kbd className="rounded border border-footer px-1.5 py-0.5">
              Enter
            </kbd>{" "}
            to select
          </span>
          <span>
            <kbd className="rounded border border-footer px-1.5 py-0.5">
              Esc
            </kbd>{" "}
            to close
          </span>
        </div>
      </MotionDiv>
    </MotionDiv>
  );
};

const subscribeNoop = () => () => {};

const SearchOverlay = ({ open, onClose }) => {
  // true on the client, false during SSR — portal needs document.body
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && <SearchPanel key="search-panel" onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
};

export default SearchOverlay;
