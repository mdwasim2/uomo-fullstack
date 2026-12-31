export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

const trim = (text, length) =>
  text.length > length ? `${text.slice(0, length - 1).trimEnd()}…` : text;

/** Plain text from editor HTML, short enough for a description tag. */
export const toDescription = (html, length = 160) =>
  trim(
    String(html || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim(),
    length,
  );

/** Breadcrumbs for search engines, from [name, path] pairs below Home. */
export const breadcrumbData = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...items].map(([name, path], index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
});
