import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Store Locator | Uomo",
  description:
    "Find your nearest Uomo store location, address details, and directions.",
  openGraph: {
    siteName: "Uomo",
    title: "Store Locator | Uomo",
    description:
      "Find your nearest Uomo store location, address details, and directions.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Store Locator | Uomo",
    description:
      "Find your nearest Uomo store location, address details, and directions.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
