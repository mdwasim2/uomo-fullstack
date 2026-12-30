"use client";

import { FiX } from "react-icons/fi";
import useToastStore from "@/store/toast";

const Toaster = () => {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[88px] z-[1300] flex flex-col items-center gap-2 lg:bottom-8"
    >
      {toasts.map(({ id, message, tone }) => (
        <div
          key={id}
          className={`pointer-events-auto flex max-w-[480px] animate-in items-center gap-3 py-2 pl-5 pr-2 text-white fade-in slide-in-from-bottom-2 texts_14_regular ${tone === "error" ? "bg-red" : "bg-head"}`}
        >
          {message}
          <button
            type="button"
            onClick={() => dismiss(id)}
            aria-label="Dismiss"
            className="flex h-8 w-8 shrink-0 items-center justify-center outline-white"
          >
            <FiX size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default Toaster;
