import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import clsx from "clsx";
import { X } from "lucide-react";
import { Button, IconButton } from "./ui";

/**
 * A modal built on <dialog>, which traps focus and closes on Escape.
 * `drawer` pins it to the right edge for editing one record of a list.
 */
export function Dialog({
  title,
  onClose,
  children,
  footer,
  drawer,
  wide,
  onSubmit,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  drawer?: boolean;
  wide?: boolean;
  onSubmit?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const node = ref.current;
    const opener = document.activeElement as HTMLElement | null;
    node?.showModal();
    return () => {
      node?.close();
      opener?.focus?.();
    };
  }, []);

  const Body = onSubmit ? "form" : "div";
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // File inputs inside also fire "cancel"
        if (event.target !== ref.current) return;
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        pressedOutside.current = event.target === ref.current;
      }}
      onClick={(event) => {
        // Not when a text selection merely ends outside
        if (pressedOutside.current && event.target === ref.current) onClose();
      }}
      className={clsx(
        "bg-surface p-0 shadow-xl",
        drawer
          ? "drawer mt-0 mr-0 mb-0 ml-auto h-dvh max-h-none w-full max-w-lg"
          : clsx(
              "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] rounded-card",
              wide ? "max-w-4xl" : "max-w-lg",
            ),
      )}
    >
      <Body
        className={clsx(
          "flex flex-col",
          drawer ? "h-full" : "max-h-[calc(100dvh-2rem)]",
        )}
        {...(onSubmit && {
          onSubmit: (event: FormEvent) => {
            event.preventDefault();
            // Forms in portals bubble through React, not the DOM
            event.stopPropagation();
            onSubmit();
          },
        })}
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line py-3 pr-3 pl-5">
          <h2 id={titleId} className="text-lg">
            {title}
          </h2>
          <IconButton icon={X} label="Close" onClick={onClose} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer && (
          <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-5 py-3">
            {footer}
          </footer>
        )}
      </Body>
    </dialog>
  );
}

type Question = {
  title: string;
  body?: ReactNode;
  confirm: string;
  danger?: boolean;
};
const ConfirmContext = createContext<(question: Question) => Promise<boolean>>(
  () => Promise.resolve(false),
);
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [question, setQuestion] = useState<Question | null>(null);
  const answer = useRef<(value: boolean) => void>(undefined);
  const ask = useCallback(
    (value: Question) =>
      new Promise<boolean>((resolve) => {
        answer.current = resolve;
        setQuestion(value);
      }),
    [],
  );
  const close = (value: boolean) => {
    answer.current?.(value);
    setQuestion(null);
  };
  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      {question && (
        <Dialog
          title={question.title}
          onClose={() => close(false)}
          footer={
            <>
              <Button onClick={() => close(false)}>Cancel</Button>
              <Button
                variant={question.danger ? "danger" : "primary"}
                onClick={() => close(true)}
              >
                {question.confirm}
              </Button>
            </>
          }
        >
          {question.body || "This cannot be undone."}
        </Dialog>
      )}
    </ConfirmContext.Provider>
  );
}
