"use client";

import Images from "@/component/common/Images";
import useAllCategories from "@/coustomHook/useAllCategories";
import useCategory from "@/store/category";
import { useMemo } from "react";
import UnderlineLink from "./UnderlineLink";

const hasSlot = (item) => item.slot >= 1 && item.slot <= 4;

const Tile = ({ className = "", image, sizes, priority, children }) => (
  <div
    className={`group relative h-[230px] overflow-hidden bg-slide sm:h-[285px] ${className}`}
  >
    {image && (
      <>
        <Images
          imgSrc={image}
          priority={priority}
          sizes={sizes}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {/* Keeps the dark text readable on busy photos */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/80 via-white/10 via-45% to-transparent" />
      </>
    )}
    <div className="absolute bottom-5 left-5 right-5 lg:bottom-6 lg:left-7.5">
      {children}
    </div>
  </div>
);

const TileTitle = ({ strong, children }) => (
  <h3 className="pb-1.5 text-[20px] font-medium leading-tight text-head lg:text-[26px]">
    <span className="font-bold uppercase">{strong}</span> {children}
  </h3>
);

const CategoryTile = ({ item, ...rest }) => {
  const setCategoryItem = useCategory((state) => state.setCategoryItem);

  return (
    <Tile image={item.image} {...rest}>
      <p className="texts_14_regular text-head">HOT LIST</p>
      <TileTitle strong={item.title}>COLLECTION</TileTitle>
      <UnderlineLink to="/shop" onClick={() => setCategoryItem(item.title)}>
        Shop now
      </UnderlineLink>
    </Tile>
  );
};

// Takes the fourth place until a fourth category exists
const NewInTile = ({ className }) => {
  const clearCategories = useCategory((state) => state.clearCategories);

  return (
    <Tile className={className}>
      <TileTitle strong="NEW">ARRIVALS</TileTitle>
      <p className="max-w-[220px] pb-1.5 texts_14_regular text-head">
        See the latest pieces added to the store.
      </p>
      <UnderlineLink to="/shop" onClick={clearCategories}>
        Shop now
      </UnderlineLink>
    </Tile>
  );
};

const Collection = ({ initialCategories }) => {
  const { data, isLoading } = useAllCategories(initialCategories);

  // Categories with a slot (1-4) come first, in slot order
  const items = useMemo(
    () =>
      (Array.isArray(data) ? data : [])
        .filter((item) => item?.title && item?.image)
        .map((item) => ({
          title: item.title,
          image: item.image,
          slot: Number(item.slotPosition),
        }))
        .sort(
          (a, b) => (hasSlot(a) ? a.slot : 5) - (hasSlot(b) ? b.slot : 5),
        )
        .slice(0, 4),
    [data],
  );

  if (isLoading) {
    return (
      <section className="mt-10 lg:mt-25">
        <div className="mx-auto max-w-[1410px] px-[15px]">
          <div className="h-[600px] animate-pulse bg-gray-100" />
        </div>
      </section>
    );
  }

  if (!items.length) return null;

  const [first, second, third, fourth] = items;
  const half = "(min-width: 1024px) 50vw, 100vw";
  const quarter = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw";

  return (
    <section className="mt-10 lg:mt-25">
      <div className="mx-auto grid max-w-[1410px] grid-cols-1 gap-3.75 px-[15px] sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[285px_285px] lg:gap-7.5">
        <CategoryTile
          item={first}
          sizes={half}
          className="h-[380px] sm:col-span-2 sm:h-[500px] lg:row-span-2 lg:h-full"
        />
        {second && (
          <CategoryTile item={second} sizes={half} className="sm:col-span-2" />
        )}
        {third && <CategoryTile item={third} sizes={quarter} />}
        {fourth ? (
          <CategoryTile item={fourth} sizes={quarter} />
        ) : (
          <NewInTile className={third ? "" : "sm:col-span-2"} />
        )}
      </div>
    </section>
  );
};

export default Collection;
