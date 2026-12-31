import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { api } from "../lib/api";
import { money } from "../lib/format";
import { useDebounced, useList } from "../lib/hooks";
import type { Product } from "../lib/types";
import { Sortable } from "./Sortable";
import { IconButton, Thumb } from "./ui";

/** Choose products by name and put them in order. */
export function ProductPicker({
  label,
  hint,
  value,
  onChange,
  max = 24,
  exclude,
}: {
  label: string;
  hint?: string;
  value: string[];
  onChange: (ids: string[]) => void;
  max?: number;
  exclude?: string;
}) {
  const [search, setSearch] = useState("");
  const term = useDebounced(search);
  const results = useList<Product>("/products", { search: term, limit: 8 });
  const chosen = useQuery({
    queryKey: ["/products", "picked", [...value].sort()],
    queryFn: async () => {
      const found = await Promise.all(
        value.map((id) =>
          api.get<Product>(`/products/${id}`).catch(() => null),
        ),
      );
      return new Map(found.flatMap((item) => (item ? [[item._id, item]] : [])));
    },
    enabled: value.length > 0,
    placeholderData: (previous) => previous,
  });

  return (
    <div role="group" aria-label={label}>
      <p className="mb-1 text-sm font-medium">{label}</p>
      {value.length > 0 && (
        <Sortable
          items={value}
          getId={(id) => id}
          onChange={onChange}
          className="mb-2 rounded border border-line"
        >
          {(id, handle) => {
            const item = chosen.data?.get(id);
            return (
              <div className="flex items-center gap-2 border-b border-line py-1 pr-1 pl-1">
                {handle}
                <Thumb src={item?.images[0]} size={32} />
                <span className="min-w-0 flex-1 truncate">
                  {item?.name ||
                    (chosen.isPending ? "Loading" : "Product not on sale")}
                </span>
                <IconButton
                  icon={X}
                  label={`Remove ${item?.name || "product"}`}
                  onClick={() =>
                    onChange(value.filter((other) => other !== id))
                  }
                />
              </div>
            );
          }}
        </Sortable>
      )}
      {value.length < max && (
        <>
          <input
            type="search"
            className="control"
            aria-label={`Search products to add to ${label}`}
            placeholder="Search products to add"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {term && (
            <ul className="mt-1 max-h-64 overflow-y-auto rounded border border-line">
              {results.data?.items
                .filter(
                  (item) => !value.includes(item._id) && item._id !== exclude,
                )
                .map((item) => (
                  <li key={item._id}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-raised"
                      onClick={() => {
                        onChange([...value, item._id]);
                        setSearch("");
                      }}
                    >
                      <Thumb src={item.images[0]} size={32} />
                      <span className="min-w-0 flex-1 truncate">
                        {item.name}
                      </span>
                      <span className="text-muted tabular-nums">
                        {money(item.price)}
                      </span>
                    </button>
                  </li>
                ))}
              {results.data?.items.length === 0 && (
                <li className="px-3 py-2 text-muted">No products match</li>
              )}
            </ul>
          )}
        </>
      )}
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}
