import { useCallback, useEffect, useRef, useState } from "react";
import { useBlocker, useSearchParams } from "react-router";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api, errorMessage } from "./api";
import { toast } from "../components/toast";
import type { List } from "./types";

/** Search, filters and page of a list, kept in the address bar. */
export function useListState(defaults: Record<string, string> = {}) {
  const [params, setParams] = useSearchParams();
  const values: Record<string, string> = { ...defaults };
  params.forEach((value, key) => {
    values[key] = value;
  });
  const set = useCallback(
    (changes: Record<string, string>) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (!("page" in changes)) next.delete("page");
          Object.entries(changes).forEach(([key, value]) =>
            value ? next.set(key, value) : next.delete(key),
          );
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );
  return { values, set, page: Number(values.page) || 1 };
}

export const useList = <T>(url: string, params?: Record<string, unknown>) =>
  useQuery({
    queryKey: [url, "list", params],
    queryFn: () => api.get<List<T>>(url, params),
    placeholderData: keepPreviousData,
  });

export const useItem = <T>(url: string, enabled = true) =>
  useQuery({
    queryKey: [url, "item"],
    queryFn: () => api.get<T>(url),
    enabled,
  });

/** Run a change, say how it went, and refresh the lists it affects. */
export function useAction<Input = void, Output = unknown>(
  action: (input: Input) => Promise<Output>,
  options: {
    done?: string | ((output: Output, input: Input) => string);
    refresh?: string[];
    onDone?: (output: Output, input: Input) => void;
    /** The caller shows the error itself */
    quiet?: boolean;
  } = {},
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (output, input) => {
      const { done } = options;
      if (done) toast(typeof done === "function" ? done(output, input) : done);
      options.refresh?.forEach((prefix) =>
        client.invalidateQueries({
          predicate: ({ queryKey }) => String(queryKey[0]).startsWith(prefix),
        }),
      );
      options.onDone?.(output, input);
    },
    onError: (error) => {
      if (!options.quiet) toast(errorMessage(error), "error");
    },
  });
}

export function useDebounced<T>(value: T, delay = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

/** An editable copy of loaded data that knows whether it was changed. */
export function useDraft<T>(source: T | undefined) {
  const [draft, setDraft] = useState(source);
  const [base, setBase] = useState(source);
  // Apart from `base`, which `accept` changes while the source stays the same
  const [seen, setSeen] = useState(source);
  if (source !== seen) {
    // New data from the server replaces the copy, unless it is being edited
    const edited = JSON.stringify(draft) !== JSON.stringify(base);
    setSeen(source);
    setBase(source);
    if (!edited || draft === undefined) setDraft(source);
  }
  return {
    draft,
    setDraft,
    isDirty: JSON.stringify(draft) !== JSON.stringify(base),
    reset: () => setDraft(base),
    /** Call with what was saved, so it no longer counts as unsaved. */
    accept: (saved: T) => {
      setBase(saved);
      setDraft(saved);
    },
  };
}

/** Ask before leaving a page with unsaved changes. */
export function useLeaveGuard(isDirty: boolean) {
  const allowed = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      !allowed.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);
  return {
    blocker,
    /** Leave without asking, after saving or deleting. */
    allowLeave: () => {
      allowed.current = true;
    },
  };
}
