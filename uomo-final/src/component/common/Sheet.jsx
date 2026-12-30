"use client";

import { useEffect, useRef } from "react";
import { FiX } from "react-icons/fi";

const POSITIONS = {
  right:
    "inset-y-0 left-auto right-0 h-dvh max-h-none w-[420px] open:slide-in-from-right",
  left: "inset-y-0 left-0 right-auto h-dvh max-h-none w-[360px] open:slide-in-from-left",
  center:
    "m-auto h-fit max-h-[calc(100dvh-32px)] w-[480px] open:zoom-in-95 open:fade-in",
};

/**
 * Drawer or dialog. The native <dialog> keeps focus inside, closes on Escape
 * and returns focus to the button that opened it.
 */
const Sheet = ({
  open,
  onClose,
  title,
  side = "right",
  footer,
  className = "",
  children,
}) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        // The backdrop belongs to the dialog element itself
        if (event.target === ref.current) onClose();
      }}
      className={`fixed max-w-[calc(100vw-32px)] overflow-hidden bg-white backdrop:bg-black/40 open:animate-in open:duration-200 ${POSITIONS[side]} ${className}`}
    >
      {open && (
        <div className="flex h-full max-h-[inherit] flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-footer py-4 pl-6 pr-4">
            <h2 className="texts_18_medium text-head">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 items-center justify-center text-head hover:text-red"
            >
              <FiX size={20} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {children}
          </div>
          {footer && (
            <div className="shrink-0 border-t border-footer p-6">{footer}</div>
          )}
        </div>
      )}
    </dialog>
  );
};

export default Sheet;
