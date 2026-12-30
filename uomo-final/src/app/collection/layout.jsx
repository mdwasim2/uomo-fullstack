import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Collection | Uomo",
  description:
    "Discover curated Uomo collections designed for modern style and everyday wear.",
  openGraph: {
    siteName: "Uomo",
    title: "Collection | Uomo",
    description:
      "Discover curated Uomo collections designed for modern style and everyday wear.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Collection | Uomo",
    description:
      "Discover curated Uomo collections designed for modern style and everyday wear.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
