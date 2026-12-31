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

/**
 * Metadata for one page. The root layout adds the store name to the title and
 * fills in the sharing tags it shares with every page.
 */
export const pageMetadata = ({
  title,
  description,
  path,
  image,
  type,
  noindex,
}) => ({
  title,
  ...(description && { description }),
  ...(path && { alternates: { canonical: path } }),
  ...(noindex && { robots: { index: false, follow: true } }),
  ...((image || type) && {
    openGraph: {
      title,
      description,
      type: type || "website",
      ...(path && { url: path }),
      ...(image && { images: [image] }),
    },
  }),
});
