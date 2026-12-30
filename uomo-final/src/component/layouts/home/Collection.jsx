"use client";

import Images from "@/component/common/Images";
import React from "react";
import Button from "@/component/common/Button";
import useAllCategories from "@/coustomHook/useAllCategories";
import useCategory from "@/store/category";
import { Link } from "react-router-dom";

const CollectionSkeletonBlock = ({ className = "" }) => {
  return (
    <div
      className={`relative overflow-hidden rounded-sm bg-slate-200 ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.8s_infinite]" />
    </div>
  );
};

const CollectionSkeleton = () => {
  return (
    <section className="lg:mt-25 mt-3.75">
      <div className="container px-[15px]">
        <div className="grid lg:grid-cols-2 grid-cols-1 gap-3.75 lg:gap-7.5">
          <div className="relative overflow-hidden rounded-sm bg-stone-100 p-4 sm:p-6 lg:p-8">
            <CollectionSkeletonBlock className="h-[260px] sm:h-[380px] lg:h-[620px] w-full" />
            <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 lg:bottom-10 lg:left-10 space-y-3">
              <CollectionSkeletonBlock className="h-3 w-20" />
              <CollectionSkeletonBlock className="h-8 w-44 sm:w-56 lg:w-64" />
              <CollectionSkeletonBlock className="h-10 w-32" />
            </div>
          </div>

          <div className="flex flex-col gap-3.75 lg:gap-7.5">
            <div className="relative overflow-hidden rounded-sm bg-stone-100 p-4 sm:p-6 lg:p-8">
              <CollectionSkeletonBlock className="h-[210px] sm:h-[250px] lg:h-[300px] w-full" />
              <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 lg:bottom-10 lg:left-10 space-y-3">
                <CollectionSkeletonBlock className="h-3 w-20" />
                <CollectionSkeletonBlock className="h-8 w-40 sm:w-52" />
                <CollectionSkeletonBlock className="h-10 w-32" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.75 lg:gap-7.5">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="relative overflow-hidden rounded-sm bg-stone-100 p-3 sm:p-6 lg:p-8"
                >
                  <CollectionSkeletonBlock className="h-[210px] sm:h-[250px] lg:h-[300px] w-full" />
                  <div className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6 lg:bottom-10 lg:left-10 space-y-3">
                    <CollectionSkeletonBlock className="h-3 w-16" />
                    <CollectionSkeletonBlock className="h-7 w-28 sm:w-36 lg:w-40" />
                    <CollectionSkeletonBlock className="h-9 w-28" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Collection = ({ initialCategories }) => {
  const { data: categoryData, isLoading: categoryLoading } =
    useAllCategories(initialCategories);
  const setCategoryItem = useCategory((state) => state.setCategoryItem);

  const collectionItems = React.useMemo(() => {
    if (!Array.isArray(categoryData)) {
      return [];
    }

    const apiItems = categoryData
      .map((item, index) => ({
        title: item?.title,
        image: item?.image,
        slotPosition: Number(item?.slotPosition),
        originalIndex: index,
      }))
      .filter((item) => item.title && item.image);

    return apiItems
      .sort((left, right) => {
        const leftHasSlot = left.slotPosition >= 1 && left.slotPosition <= 4;
        const rightHasSlot = right.slotPosition >= 1 && right.slotPosition <= 4;

        if (leftHasSlot && rightHasSlot) {
          return left.slotPosition - right.slotPosition;
        }

        if (leftHasSlot) {
          return -1;
        }

        if (rightHasSlot) {
          return 1;
        }

        return left.originalIndex - right.originalIndex;
      })
      .slice(0, 4);
  }, [categoryData]);

  const [womenCategory, menCategory, kidsCategory, fourthCategory] =
    collectionItems;

  const handleCategoryShop = (title) => {
    setCategoryItem(title || "");
  };

  if (categoryLoading) {
    return <CollectionSkeleton />;
  }

  if (collectionItems.length === 0) {
    return null;
  }

  return (
    <>
      <section className="lg:mt-25 mt-3.75">
        <div className="container px-[15px]">
          <div className="grid lg:grid-cols-2 grid-cols-1 gap-3.75 lg:gap-7.5">
            {/* ── Women Collection ── */}
            {womenCategory ? (
              <div className="relative group overflow-hidden">
                <Images
                  className="w-full h-[260px] sm:h-[380px] lg:h-[620px] object-cover object-center"
                  imgSrc={womenCategory.image}
                  imgAlt={womenCategory.title || ""}
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-black/5 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 lg:bottom-10 lg:left-10">
                  <p className="texts_14_regular text-head text-[11px] sm:text-[14px]">
                    HOT LIST
                  </p>
                  <h3 className="text-head font-medium text-[16px] sm:text-[20px] lg:text-[26px] pb-1 leading-tight">
                    <span className="font-bold">
                      {womenCategory.title?.toUpperCase()}
                    </span>{" "}
                    COLLECTION
                  </h3>
                  <Link
                    to="/shop"
                    onClick={() => handleCategoryShop(womenCategory.title)}
                  >
                    <Button
                      className={"hover:after:w-12.5"}
                      btnText={"SHOP NOW"}
                    />
                  </Link>
                </div>
              </div>
            ) : null}

            {/* ── Right Column ── */}
            <div className="flex flex-col gap-3.75 lg:gap-7.5">
              {/* Men Collection */}
              {menCategory ? (
                <div className="relative group overflow-hidden">
                  <Images
                    className="w-full h-[210px] sm:h-[250px] lg:h-[300px] object-cover object-center"
                    imgSrc={menCategory.image}
                    imgAlt={menCategory.title || ""}
                    sizes="(min-width: 1024px) 25vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-black/5 to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 lg:bottom-10 lg:left-10">
                    <p className="texts_14_regular text-head text-[11px] sm:text-[14px]">
                      HOT LIST
                    </p>
                    <h3 className="text-head font-medium text-[16px] sm:text-[20px] lg:text-[26px] pb-1 leading-tight">
                      <span className="font-bold">
                        {menCategory.title?.toUpperCase()}
                      </span>{" "}
                      COLLECTION
                    </h3>
                    <Link
                      to="/shop"
                      onClick={() => handleCategoryShop(menCategory.title)}
                    >
                      <Button
                        className={"hover:after:w-12.5"}
                        btnText={"SHOP NOW"}
                      />
                    </Link>
                  </div>
                </div>
              ) : null}

              {/* Kids + Gift Cards — side by side  */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.75 lg:gap-7.5">
                {/* Kids Collection */}
                {kidsCategory ? (
                  <div
                    className={`relative group overflow-hidden ${
                      fourthCategory ? "" : "sm:col-span-2"
                    }`}
                  >
                    <Images
                      className="w-full h-[210px] sm:h-[250px] lg:h-[300px] object-cover object-center"
                      imgSrc={kidsCategory.image}
                      imgAlt={kidsCategory.title || ""}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-black/5 to-transparent pointer-events-none" />
                    <div className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6 lg:bottom-10 lg:left-10">
                      <p className="texts_14_regular text-head text-[10px] sm:text-[14px]">
                        HOT LIST
                      </p>
                      <h3 className="text-head font-medium text-[13px] sm:text-[18px] lg:text-[26px] pb-1 leading-tight">
                        <span className="font-bold">
                          {kidsCategory.title?.toUpperCase()}
                        </span>{" "}
                        <span>COLLECTION</span>
                      </h3>
                      <Link
                        to="/shop"
                        onClick={() => handleCategoryShop(kidsCategory.title)}
                      >
                        <Button
                          className={"hover:after:w-12.5"}
                          btnText={"SHOP NOW"}
                        />
                      </Link>
                    </div>
                  </div>
                ) : null}

                {/* E-Gift Cards */}
                {fourthCategory ? (
                  <div
                    className={`relative group overflow-hidden ${
                      kidsCategory ? "" : "sm:col-span-2"
                    }`}
                  >
                    <Images
                      className="w-full h-[210px] sm:h-[250px] lg:h-[300px] object-cover object-center"
                      imgSrc={fourthCategory.image}
                      imgAlt={fourthCategory.title || ""}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-black/5 to-transparent pointer-events-none" />
                    <div className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6 lg:bottom-10 lg:left-10">
                      <p className="texts_14_regular text-head text-[10px] sm:text-[14px]">
                        HOT LIST
                      </p>
                      <h3 className="text-head font-medium text-[13px] sm:text-[18px] lg:text-[26px] pb-1 leading-tight">
                        <span className="font-bold">
                          {fourthCategory.title?.toUpperCase()}
                        </span>{" "}
                        <span>COLLECTION</span>
                      </h3>
                      <Link
                        to="/shop"
                        onClick={() => handleCategoryShop(fourthCategory.title)}
                      >
                        <Button
                          className={"hover:after:w-12.5"}
                          btnText={"SHOP NOW"}
                        />
                      </Link>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Collection;
