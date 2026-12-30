import { lazy, Suspense, useMemo, useRef } from "react";
import { Skeleton } from "./ui";

const JoditEditor = lazy(() => import("jodit-react"));

const BUTTONS =
  "paragraph,|,bold,italic,underline,|,ul,ol,|,link,image,table,hr,|,undo,redo,source";

export function RichText({
  label,
  value,
  onChange,
  height = 320,
}: {
  label: string;
  value: string;
  onChange: (html: string) => void;
  height?: number;
}) {
  // The editor keeps its first onChange; the ref always points to the latest
  const latest = useRef(onChange);
  latest.current = onChange;
  const config = useMemo(
    () => ({
      height,
      minHeight: 200,
      buttons: BUTTONS,
      buttonsMD: BUTTONS,
      buttonsSM: BUTTONS,
      buttonsXS: "paragraph,bold,italic,ul,ol,link,source",
      showCharsCounter: false,
      showWordsCounter: false,
      showXPathInStatusbar: false,
      statusbar: false,
      toolbarAdaptive: true,
      askBeforePasteHTML: false,
      defaultActionOnPaste: "insert_clear_html" as const,
      controls: {
        paragraph: {
          list: {
            p: "Text",
            h2: "Heading",
            h3: "Small heading",
            blockquote: "Quote",
          },
        },
      },
      theme:
        document.documentElement.dataset.theme === "dark" ? "dark" : "default",
      iframe: false,
      placeholder: "",
      aria: { label },
    }),
    [height, label],
  );
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1 text-sm font-medium">{label}</p>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <JoditEditor
          value={value}
          config={config}
          onBlur={(html) => latest.current(html)}
          onChange={(html) => latest.current(html)}
        />
      </Suspense>
    </div>
  );
}
