"use client";

import { useEffect, useState } from "react";
import CmsPage from "@/component/common/CmsPage";
import PageHeader from "@/component/common/PageHeader";
import PageSections from "@/component/common/PageSections";
import Container from "@/component/common/Container";
import HomeSections from "@/component/layouts/home/HomeSections";

const DASHBOARD_ORIGIN = new URL(
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:5174",
).origin;

const PagePreview = ({ page }) =>
  page.kind === "builtin" ? (
    <>
      <Container className="pb-12 pt-10 lg:pt-16">
        <PageHeader page={page} slug={page.slug} />
        <p className="border border-dashed border-second px-6 py-16 text-center texts_16_regular text-second">
          The store fills in this part of the page
        </p>
      </Container>
      <PageSections page={page} />
    </>
  ) : (
    <CmsPage page={page} />
  );

/**
 * Shown inside the dashboard's editors. It draws the unsaved homepage sections
 * or page that the dashboard sends, and only listens to the dashboard.
 */
const Preview = ({ kind }) => {
  const [content, setContent] = useState({ sections: [] });
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const handleMessage = (event) => {
      if (
        event.origin !== DASHBOARD_ORIGIN ||
        event.data?.type !== "uomo:preview"
      ) {
        return;
      }
      setContent(event.data);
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
      className={kind === "home" ? "pb-12 lg:pb-24" : ""}
      // Links would lead the preview away from the page being edited
      onClickCapture={(event) => {
        if (event.target.closest("a")) event.preventDefault();
      }}
    >
      {kind === "home" ? (
        <>
          <h1 className="sr-only">Homepage preview</h1>
          <HomeSections sections={content.sections} alts={content.alts} />
        </>
      ) : (
        content.page && <PagePreview page={content.page} />
      )}
    </main>
  );
};

export default Preview;
