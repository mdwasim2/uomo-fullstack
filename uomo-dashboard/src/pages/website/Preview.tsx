import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { Card, IconButton } from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { STORE_URL } from "../../lib/format";
import { useDebounced } from "../../lib/hooks";

const DEVICES = [
  { key: "desktop", label: "Computer", icon: Monitor, width: 1280 },
  { key: "tablet", label: "Tablet", icon: Tablet, width: 768 },
  { key: "phone", label: "Phone", icon: Smartphone, width: 390 },
];

/**
 * The real storefront in a frame, drawing what is being edited. `url` turns the
 * unsaved `body` into what shoppers would get.
 */
export function Preview({
  kind,
  url,
  body,
  activeId,
  extra,
}: {
  kind: "home" | "page";
  url: string;
  body: Record<string, unknown>;
  activeId?: string | null;
  /** Passed on to the storefront as it is */
  extra?: Record<string, unknown>;
}) {
  const [device, setDevice] = useState(DEVICES[0]);
  const [scale, setScale] = useState(1);
  const [isReady, setIsReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const settled = useDebounced(JSON.stringify(body), 500);
  // As text, because the object is a new one each time the editor draws
  const extraText = JSON.stringify(extra || {});
  const { data, isError, error } = useQuery({
    queryKey: ["/cms/preview", url, settled],
    queryFn: () => api.post<Record<string, unknown>>(url, JSON.parse(settled)),
    placeholderData: (previous) => previous,
    gcTime: 0,
  });

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (
        event.origin === new URL(STORE_URL).origin &&
        event.data?.type === "uomo:ready"
      ) {
        setIsReady(true);
      }
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  useEffect(() => {
    if (!isReady || !data) return;
    frame.current?.contentWindow?.postMessage(
      {
        type: "uomo:preview",
        activeId,
        ...(kind === "home"
          ? data
          : { page: { ...data, ...JSON.parse(extraText) } }),
      },
      new URL(STORE_URL).origin,
    );
  }, [isReady, data, activeId, kind, extraText]);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const fit = () => setScale(Math.min(1, node.clientWidth / device.width));
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    fit();
    return () => observer.disconnect();
  }, [device]);

  const height = 760;
  return (
    <Card
      title="Preview"
      flush
      actions={
        <div role="group" aria-label="Preview size" className="flex">
          {DEVICES.map((item) => (
            <IconButton
              key={item.key}
              icon={item.icon}
              label={item.label}
              aria-pressed={item === device}
              className={item === device ? "bg-raised !text-ink" : ""}
              onClick={() => setDevice(item)}
            />
          ))}
        </div>
      }
    >
      {isError && (
        <p
          role="alert"
          className="mx-5 mb-3 rounded-control bg-warn-soft px-3 py-2 text-warn"
        >
          The preview shows your last valid version. {errorMessage(error)}
        </p>
      )}
      <div
        ref={box}
        className="relative overflow-hidden border-t border-line bg-raised"
        style={{ height }}
      >
        <iframe
          ref={frame}
          title="Preview of your store"
          src={`${STORE_URL}/preview/${kind}`}
          className="absolute top-0 left-1/2 origin-top border-0 bg-white"
          style={{
            width: device.width,
            height: height / scale,
            transform: `translateX(-50%) scale(${scale})`,
          }}
        />
        {!isReady && (
          <p className="absolute inset-x-0 top-1/3 text-center text-ink-2">
            Opening your store at {STORE_URL.replace(/^https?:\/\//, "")}
          </p>
        )}
      </div>
    </Card>
  );
}
