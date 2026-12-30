"use client";

import { useEffect, useState } from "react";
import HomeSections from "@/component/layouts/home/HomeSections";

const DASHBOARD_ORIGIN = new URL(
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:5174",
).origin;

/**
 * Shown inside the dashboard's homepage editor. It draws the unsaved sections
 * that the dashboard sends, and only listens to the dashboard.
 */
const HomePreview = () => {
  const [sections, setSections] = useState([]);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const handleMessage = (event) => {
      if (
        event.origin !== DASHBOARD_ORIGIN ||
        event.data?.type !== "uomo:preview"
      ) {
        return;
      }
      setSections(event.data.sections || []);
      setActiveId(event.data.activeId);
    };
    window.addEventListener("message", handleMessage);
    if (window.parent !== window) {
      window.parent.postMessage({ type: "uomo:ready" }, DASHBOARD_ORIGIN);
    }
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  useEffect(() => {
    if (!activeId) return;
    document
      .querySelector(`[data-section="${CSS.escape(activeId)}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [activeId]);

  return (
    <main
      className="pb-12 lg:pb-24"
      // Links would lead the preview away from the page being edited
      onClickCapture={(event) => {
        if (event.target.closest("a")) event.preventDefault();
      }}
    >
      <h1 className="sr-only">Homepage preview</h1>
      <HomeSections sections={sections} />
    </main>
  );
};

export default HomePreview;
