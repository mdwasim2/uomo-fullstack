import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Shop | Uomo",
  description:
    "Browse Uomo's latest apparel, accessories, and standout seasonal pieces in one place.",
  openGraph: {
    siteName: "Uomo",
    title: "Shop | Uomo",
    description:
      "Browse Uomo's latest apparel, accessories, and standout seasonal pieces in one place.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shop | Uomo",
    description:
      "Browse Uomo's latest apparel, accessories, and standout seasonal pieces in one place.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
