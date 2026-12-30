import { useEffect, useRef, useSyncExternalStore } from "react";
import clsx from "clsx";
import { X } from "lucide-react";

type Item = { id: number; text: string; tone: "ok" | "error" };

let items: Item[] = [];
let next = 1;
const listeners = new Set<() => void>();
const update = (value: Item[]) => {
  items = value;
  listeners.forEach((listener) => listener());
};
const dismiss = (id: number) => update(items.filter((item) => item.id !== id));

export const toast = (text: string, tone: Item["tone"] = "ok") => {
  const id = next++;
  update([...items.slice(-2), { id, text, tone }]);
  setTimeout(() => dismiss(id), tone === "error" ? 8000 : 4000);
};

export function Toaster() {
  const list = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => items,
  );
  const region = useRef<HTMLDivElement>(null);

  // Reopening the popover puts messages above any dialog opened since
  useEffect(() => {
    const node = region.current;
    if (!node?.showPopover) return;
    if (node.matches(":popover-open")) node.hidePopover();
    if (list.length) node.showPopover();
  }, [list]);

  return (
    <div
      ref={region}
      popover="manual"
      role="status"
      className="fixed inset-auto right-4 bottom-4 m-0 w-[min(24rem,calc(100vw-2rem))] space-y-2 overflow-visible border-0 bg-transparent p-0"
    >
      {list.map((item) => (
        <div
          key={item.id}
          className={clsx(
            "flex items-start gap-3 rounded-control px-4 py-3 shadow-lg",
            item.tone === "error"
              ? "bg-[#a80016] text-white"
              : "bg-ink text-on-ink",
          )}
        >
          <p className="min-w-0 flex-1 break-words">{item.text}</p>
          <button
            type="button"
            aria-label="Dismiss"
            className="mt-0.5 -mr-1 rounded p-0.5 opacity-80 hover:opacity-100"
            onClick={() => dismiss(item.id)}
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
