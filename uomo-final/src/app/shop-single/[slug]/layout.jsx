export const generateMetadata = async ({ params }) => {
  const { slug: rawSlug } = await params;
  const slug = String(rawSlug || "");
  const title = slug
    ? `${slug.replace(/-/g, " ")} | Uomo`
    : "Product Details | Uomo";
  const description =
    "Explore product details, variants, pricing, and purchase options at Uomo.";

  return {
    title,
    description,
    openGraph: {
      siteName: "Uomo",
      title,
      description,
      type: "website",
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
