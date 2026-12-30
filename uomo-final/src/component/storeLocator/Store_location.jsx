"use client";

import { useDeferredValue, useState } from "react";
import { FiSearch } from "react-icons/fi";
import Container from "@/component/common/Container";
import EmptyState from "@/component/common/EmptyState";
import useStoreLocations from "@/coustomHook/useStoreLocations";

const StoreLocation = () => {
  const {
    data: stores = [],
    isLoading,
    isError,
    refetch,
  } = useStoreLocations();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const words = useDeferredValue(query).toLowerCase().split(/\s+/);

  const found = stores.filter((store) => {
    const text = [
      store.name,
      store.title,
      store.address,
      store.city,
      store.country,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const active = found.find((store) => store.id === selectedId) || found[0];

  return (
    <Container className="pb-16 pt-10 lg:pb-24 lg:pt-16">
      <h1 className="head_35_bold pb-8 text-head lg:pb-12">Find a store</h1>
      {isLoading ? (
        <div className="min-h-[480px]" />
      ) : isError ? (
        <EmptyState
          title="The stores could not be loaded"
          action="Try again"
          onAction={() => refetch()}
        />
      ) : stores.length === 0 ? (
        <EmptyState
          title="We are online only for now"
          text="Order here and we will deliver to you."
          to="/shop"
          action="Shop all"
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[400px_1fr] lg:gap-12">
          <div>
            {stores.length > 3 && (
              <div className="mb-4 flex items-center border border-[#8c8c8c] pl-4 focus-within:border-head">
                <FiSearch size={18} className="text-second" />
                <input
                  type="search"
                  aria-label="Search stores"
                  placeholder="City or area"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-12 min-w-0 flex-1 px-3 text-[16px] text-head outline-none placeholder:text-second"
                />
              </div>
            )}
            {found.length === 0 && (
              <p className="py-6 texts_16_regular text-second">
                No store there yet
              </p>
            )}
            <ul className="divide-y divide-footer border-y border-footer lg:max-h-[600px] lg:overflow-y-auto">
              {found.map((store) => (
                <li
                  key={store.id}
                  className={`border-l-2 py-5 pl-5 ${store === active ? "border-l-head" : "border-l-transparent"}`}
                >
                  <h2 className="texts_18_medium text-head">
                    <button
                      type="button"
                      aria-pressed={store === active}
                      onClick={() => setSelectedId(store.id)}
                      className="text-left hover:text-red"
                    >
                      {store.name || store.title}
                    </button>
                  </h2>
                  <p className="pt-1 texts_14_regular text-head">
                    {[store.address, store.city].filter(Boolean).join(", ")}
                  </p>
                  {store.workingHours && (
                    <p className="texts_14_regular text-second">
                      {store.workingHours}
                    </p>
                  )}
                  <p className="flex flex-wrap gap-x-5 pt-1 texts_14_medium text-head">
                    {store.phone && (
                      <a href={`tel:${store.phone}`} className="hover:text-red">
                        {store.phone}
                      </a>
                    )}
                    {store.mapLink && (
                      <a
                        href={store.mapLink}
                        target="_blank"
                        rel="noreferrer"
                        className="underline underline-offset-4 hover:text-red"
                      >
                        Directions
                      </a>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          {active?.mapEmbedUrl && (
            <iframe
              key={active.id}
              src={active.mapEmbedUrl}
              title={`Map of ${active.name || active.title}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[360px] w-full border-0 bg-secondbg lg:h-[600px]"
            />
          )}
        </div>
      )}
    </Container>
  );
};

export default StoreLocation;
