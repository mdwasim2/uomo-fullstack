"use client";

import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { useEffect, useRef } from "react";

const API =
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5000/api";
const METRICS = ["LCP", "INP", "CLS", "FCP", "TTFB"];
const PAGES = [
  [/^\/$/, "home"],
  [/^\/shop$/, "shop"],
  [/^\/category\//, "category"],
  [/^\/shop-single\//, "product"],
  [/^\/journal/, "journal"],
  [/^\/cart/, "checkout"],
  [/^\/(dashboard|login-register|lost-password|reset-password)/, "account"],
];
const pageType = (path) =>
  PAGES.find(([pattern]) => pattern.test(path))?.[1] || "page";

// Collected outside the component, which the browser may leave at any moment
const values = {};
const collect = ({ name, value }) => {
  if (METRICS.includes(name)) values[name] = value;
};

/**
 * Sends how fast the first page opened, once, when the visitor leaves it. It
 * holds the kind of page, the kind of device and the times: nothing that says
 * who the visitor is.
 */
const WebVitals = () => {
  const firstPath = useRef(usePathname());
  useReportWebVitals(collect);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return undefined;
    let isSent = false;
    const send = () => {
      if (isSent || document.visibilityState !== "hidden") return;
      if (!Object.keys(values).length) return;
      isSent = true;
      fetch(`${API}/analytics/vitals`, {
        method: "POST",
        keepalive: true,
        credentials: "omit",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: pageType(firstPath.current),
          device: window.matchMedia("(max-width: 1023px)").matches
            ? "mobile"
            : "desktop",
          metrics: values,
        }),
      }).catch(() => {});
    };
    document.addEventListener("visibilitychange", send);
    return () => document.removeEventListener("visibilitychange", send);
  }, []);

  return null;
};

export default WebVitals;
