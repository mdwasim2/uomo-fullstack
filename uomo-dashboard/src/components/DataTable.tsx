import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import type { UseQueryResult } from "@tanstack/react-query";
import clsx from "clsx";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";
import { errorMessage } from "../lib/api";
import { number } from "../lib/format";
import { useDebounced } from "../lib/hooks";
import type { List } from "../lib/types";
import { Checkbox, IconButton, LoadError, Skeleton, type Option } from "./ui";

export type Column<T> = {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  align?: "right";
  /** Field the API sorts by */
  sort?: string;
  /** Hidden on small screens, where a row becomes a short card */
  desktopOnly?: boolean;
  className?: string;
};

type Props<T> = {
  label: string;
  query: UseQueryResult<List<T>>;
  columns: Column<T>[];
  empty: ReactNode;
  /** Opens when the row is clicked; the first column should also link there */
  rowLink?: (row: T) => string;
  onRowClick?: (row: T) => void;
  page?: number;
  onPage?: (page: number) => void;
  sort?: string;
  onSort?: (sort: string) => void;
  selected?: string[];
  onSelect?: (ids: string[]) => void;
};

export function DataTable<T extends { _id: string }>({
  label,
  query,
  columns,
  empty,
  rowLink,
  onRowClick,
  page = 1,
  onPage,
  sort,
  onSort,
  selected,
  onSelect,
}: Props<T>) {
  const navigate = useNavigate();
  const { data, isPending, isError, error, refetch, isPlaceholderData } = query;

  if (isError && !data) {
    return (
      <LoadError message={errorMessage(error)} onRetry={() => refetch()} />
    );
  }
  if (isPending || !data) {
    return (
      <div
        className="space-y-3 p-5"
        role="status"
        aria-label={`Loading ${label}`}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-10" />
        ))}
      </div>
    );
  }
  if (!data.items.length) return <>{empty}</>;

  const ids = data.items.map((row) => row._id);
  const allSelected = ids.every((id) => selected?.includes(id));
  const toggle = (id: string) =>
    onSelect?.(
      selected?.includes(id)
        ? selected.filter((item) => item !== id)
        : [...(selected || []), id],
    );
  const pages = Math.ceil(data.total / data.limit);
  const isClickable = rowLink || onRowClick;

  return (
    <>
      <div className="relative overflow-x-auto">
        <table
          aria-label={label}
          aria-busy={isPlaceholderData}
          className={clsx(
            "w-full text-left",
            isPlaceholderData && "opacity-60",
          )}
        >
          <thead className="max-md:sr-only">
            <tr className="border-b border-line text-sm text-muted">
              {selected && (
                <th scope="col" className="w-10 py-2 pl-5">
                  <Checkbox
                    label="Select all on this page"
                    hideLabel
                    checked={allSelected}
                    indeterminate={!allSelected && selected.length > 0}
                    onChange={() => onSelect?.(allSelected ? [] : ids)}
                  />
                </th>
              )}
              {columns.map((column) => {
                const isSorted =
                  column.sort && sort?.replace("-", "") === column.sort;
                const isDescending = sort?.startsWith("-");
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      isSorted
                        ? isDescending
                          ? "descending"
                          : "ascending"
                        : undefined
                    }
                    className={clsx(
                      "px-3 py-2 font-normal whitespace-nowrap first:pl-5 last:pr-5",
                      column.align === "right" && "text-right",
                    )}
                  >
                    {column.sort && onSort ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 hover:text-ink"
                        onClick={() =>
                          onSort(
                            isSorted && isDescending
                              ? column.sort!
                              : `-${column.sort}`,
                          )
                        }
                      >
                        {column.label}
                        {isSorted &&
                          (isDescending ? (
                            <ArrowDown size={14} aria-hidden />
                          ) : (
                            <ArrowUp size={14} aria-hidden />
                          ))}
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {data.items.map((row) => (
              <tr
                key={row._id}
                onClick={(event) => {
                  // Links, buttons and selected text keep their own behaviour
                  if (
                    !isClickable ||
                    (event.target as HTMLElement).closest(
                      "a, button, input, label, select",
                    ) ||
                    window.getSelection()?.toString()
                  ) {
                    return;
                  }
                  if (onRowClick) onRowClick(row);
                  else navigate(rowLink!(row));
                }}
                className={clsx(
                  "border-b border-line transition-colors last:border-0 max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-4 max-md:gap-y-1 max-md:px-5 max-md:py-3",
                  isClickable && "cursor-pointer hover:bg-ground",
                  selected?.includes(row._id) && "bg-raised",
                )}
              >
                {selected && (
                  <td className="py-3 align-middle max-md:py-0 md:pl-5">
                    <Checkbox
                      label="Select this row"
                      hideLabel
                      checked={selected.includes(row._id)}
                      onChange={() => toggle(row._id)}
                    />
                  </td>
                )}
                {columns.map((column, index) => (
                  <td
                    key={column.key}
                    className={clsx(
                      "align-middle max-md:py-0 md:px-3 md:py-3 md:first:pl-5 md:last:pr-5",
                      index === 0 &&
                        (selected
                          ? "max-md:w-[calc(100%-2rem)]"
                          : "max-md:w-full"),
                      column.align === "right" && "tabular-nums md:text-right",
                      column.desktopOnly && "max-md:hidden",
                      column.className,
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {onPage && data.total > data.limit && (
        <nav
          aria-label={`Pages of ${label}`}
          className="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-ink-2 tabular-nums"
        >
          <span>
            {number((page - 1) * data.limit + 1)} to{" "}
            {number(Math.min(page * data.limit, data.total))} of{" "}
            {number(data.total)}
          </span>
          <span className="flex gap-1">
            <IconButton
              icon={ChevronLeft}
              label="Previous page"
              disabled={page <= 1}
              onClick={() => onPage(page - 1)}
            />
            <IconButton
              icon={ChevronRight}
              label="Next page"
              disabled={page >= pages}
              onClick={() => onPage(page + 1)}
            />
          </span>
        </nav>
      )}
    </>
  );
}

export function SearchBox({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const [text, setText] = useState(value);
  const settled = useDebounced(text);
  useEffect(() => {
    if (settled !== value) onChange(settled);
    // Only typing should trigger a search
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled]);
  return (
    <span className="relative block w-full sm:w-72">
      <Search
        size={16}
        aria-hidden
        className="pointer-events-none absolute top-3 left-3 text-muted"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        className="control pl-9"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </span>
  );
}

export const Filter = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
}) => (
  <select
    aria-label={label}
    className="control w-auto max-w-48"
    value={value}
    onChange={(event) => onChange(event.target.value)}
  >
    <option value="">{label}</option>
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </select>
);

export const Toolbar = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
    {children}
  </div>
);
