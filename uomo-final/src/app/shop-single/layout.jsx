import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Product Details | Uomo",
  description:
    "Explore product details, variants, pricing, and purchase options at Uomo.",
  openGraph: {
    siteName: "Uomo",
    title: "Product Details | Uomo",
    description:
      "Explore product details, variants, pricing, and purchase options at Uomo.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Product Details | Uomo",
    description:
      "Explore product details, variants, pricing, and purchase options at Uomo.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
