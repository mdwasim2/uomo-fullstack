const toTitle = (value) =>
  decodeURIComponent(String(value || ""))
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const generateMetadata = async ({ params }) => {
  const { slug: rawSlug } = await params;
  const label = toTitle(rawSlug);
  const title = label ? `${label} | Journal | Uomo` : "Journal | Uomo";
  const description =
    "Read Uomo journal stories, style inspiration, campaign highlights, and editorial updates.";

  return {
    title,
    description,
    openGraph: {
      siteName: "Uomo",
      title,
      description,
      type: "article",
      images: ["/favicon.png"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/favicon.png"],
    },
  };
};

const Layout = ({ children }) => {
  return children;
};

export default Layout;
