import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { useAction, useDraft, useLeaveGuard } from "./hooks";
import type { Settings } from "./types";

type Answer = { settings: Settings; fonts: string[] };
const KEY = ["/cms/admin/settings"];

/** Edit some groups of the store settings; only those are sent back. */
export function useSettings<K extends keyof Settings>(groups: K[]) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    queryFn: () => api.get<Answer>("/cms/admin/settings"),
    refetchOnWindowFocus: false,
  });
  const pick = (settings: Settings) =>
    Object.fromEntries(groups.map((key) => [key, settings[key]])) as Pick<
      Settings,
      K
    >;

  const [seen, setSeen] = useState<Settings>();
  const [source, setSource] = useState<Pick<Settings, K>>();
  if (query.data && query.data.settings !== seen) {
    setSeen(query.data.settings);
    setSource(pick(query.data.settings));
  }
  const state = useDraft(source);
  const guard = useLeaveGuard(state.isDirty);
  const save = useAction(
    () => api.put<{ settings: Settings }>("/cms/admin/settings", state.draft),
    {
      done: "Saved. Your store updates within a minute.",
      onDone: ({ settings }) => {
        state.accept(pick(settings));
        client.setQueryData<Answer>(KEY, (old) => old && { ...old, settings });
      },
    },
  );
  return {
    ...state,
    query,
    fonts: query.data?.fonts || [],
    guard,
    save,
    setGroup: <G extends K>(key: G, changes: Partial<Settings[G]>) =>
      state.setDraft(
        (current) =>
          current && { ...current, [key]: { ...current[key], ...changes } },
      ),
  };
}
