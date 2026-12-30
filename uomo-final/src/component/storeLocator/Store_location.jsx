"use client";

import React, { useEffect, useMemo, useState } from "react";
import Container from "../common/Container";
import { IoSearchOutline } from "react-icons/io5";
import { IoClose } from "react-icons/io5";
import useStoreLocations from "@/coustomHook/useStoreLocations";

const SkeletonBlock = ({ className = "" }) => (
  <div className={`animate-pulse rounded bg-gray-200/80 ${className}`} />
);

const Store_location = () => {
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const { data: storeLocations = [], isLoading } = useStoreLocations({
    search: searchTerm,
  });
  const [selectedStoreId, setSelectedStoreId] = useState(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearchTerm(searchInput.trim());
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  const selectedStore = useMemo(
    () =>
      storeLocations.find((store) => store.id === selectedStoreId) ||
      storeLocations[0] ||
      null,
    [selectedStoreId, storeLocations],
  );

  const activeStore = selectedStore;

  return (
    <div className="mt-20 pt-13.75 lg:my-24">
      <Container>
        <h3 className="text-2xl font-bold lg:head_35_bold text-head uppercase">
          Store Locator
        </h3>
        <div className="mt-3 flex flex-col xl:flex-row lg:mt-12.25 lg:gap-x-2.5">
          <div className="">
            <div className="border-b border-[#E4E4E4] pb-8.25 lg:w-117">
              <div className="p-5 border border-[#E4E4E4] flex items-center justify-between">
                <input
                  type="text"
                  placeholder="Enter your country or city"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  className="texts_14_regular text-second w-full lg:w-117"
                />
                <IoSearchOutline />
              </div>
              {isLoading ? (
                <div className="pt-7.5 space-y-4">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={`store-location-skeleton-${index}`}
                      className="border-b border-[#E4E4E4] pb-8.25"
                    >
                      <SkeletonBlock className="h-6 w-44" />
                      <SkeletonBlock className="mt-4 h-4 w-full" />
                      <SkeletonBlock className="mt-2 h-4 w-32" />
                      <SkeletonBlock className="mt-2 h-4 w-36" />
                      <SkeletonBlock className="mt-2 h-4 w-52" />
                      <SkeletonBlock className="mt-5 h-4 w-28" />
                    </div>
                  ))}
                </div>
              ) : storeLocations.length > 0 ? (
                <div className="pt-7.5">
                  {storeLocations.map((store, index) => {
                    const isActive = activeStore?.id === store.id;
                    const hasSecondaryTitle =
                      store.title && store.title !== store.name;

                    return (
                      <div key={store.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedStoreId(store.id)}
                          className={`w-full text-left ${
                            index !== storeLocations.length - 1
                              ? "border-b border-[#E4E4E4] pb-8.25"
                              : ""
                          } ${index !== 0 ? "pt-7.5" : ""}`}
                        >
                          <h5
                            className={`texts_18_medium pt-0 ${
                              isActive ? "text-head" : "text-second"
                            }`}
                          >
                            {store.name || store.title}
                          </h5>
                          {hasSecondaryTitle && (
                            <p className="texts_14_regular text-second pt-1">
                              {store.title}
                            </p>
                          )}
                          <p className="texts_14_regular text-head pt-2.75">
                            {store.address}
                          </p>
                          {store.country && (
                            <p className="texts_14_regular text-head">
                              {store.country}
                            </p>
                          )}
                          {store.phone && (
                            <p className="texts_14_regular text-head">
                              {store.phone}
                            </p>
                          )}
                          {store.workingHours && (
                            <p className="texts_14_regular text-head">
                              {store.workingHours}
                            </p>
                          )}
                          <span className="relative inline-block pt-5 text-[13px] font-medium uppercase text-head duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-17 after:content-[''] after:bg-head hover:after:w-25.75">
                            SEE ON THE MAP
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="texts_14_regular text-head pt-7.5">
                  No store locations found.
                </p>
              )}
            </div>
          </div>
          <div className="relative mt-8 xl:mt-0">
            {isLoading ? (
              <SkeletonBlock className="h-75 w-full rounded-none lg:h-188 lg:w-232.5" />
            ) : activeStore ? (
              <iframe
                src={activeStore.mapEmbedUrl}
                className="h-75 w-full lg:h-188 lg:w-232.5"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={activeStore.title}
              ></iframe>
            ) : (
              <div className="flex h-75 w-full items-center justify-center border border-[#E4E4E4] text-head texts_14_regular lg:h-188 lg:w-232.5">
                No map available
              </div>
            )}
            {activeStore && (
              <div
                className=" mt-4 
    md:absolute md:mt-0   
    md:top-1/2 md:left-12.5 lg:left-41.5 
    md:-translate-y-1/2 
    w-full md:w-100    
    py-6.75 px-7.75 
    bg-white 
    shadow-[0_0_25px_0_rgba(34,34,34,0.05)] 
    rounded-sm
    z-10"
              >
                <h5 className="texts_18_medium text-head flex  justify-between gap-4">
                  {activeStore.name || activeStore.title}
                  <button
                    type="button"
                    onClick={() => setSelectedStoreId(null)}
                    className="cursor-pointer"
                  >
                    <IoClose />
                  </button>
                </h5>
                {activeStore.title &&
                  activeStore.title !== activeStore.name && (
                    <p className="texts_14_regular text-second pt-1">
                      {activeStore.title}
                    </p>
                  )}
                <p className="texts_14_regular text-head pt-2.75">
                  {activeStore.address}
                </p>
                {activeStore.country && (
                  <p className="texts_14_regular text-head">
                    {activeStore.country}
                  </p>
                )}
                {activeStore.phone && (
                  <p className="texts_14_regular text-head">
                    {activeStore.phone}
                  </p>
                )}
                {activeStore.workingHours && (
                  <p className="texts_14_regular text-head">
                    {activeStore.workingHours}
                  </p>
                )}
                {activeStore.mapLink && (
                  <a
                    href={activeStore.mapLink}
                    target="_blank"
                    rel="noreferrer"
                    className="relative inline-block pt-5 text-[13px] font-medium uppercase text-head duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-17 after:content-[''] after:bg-head hover:after:w-25.75"
                  >
                    SEE ON THE MAP
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Store_location;
