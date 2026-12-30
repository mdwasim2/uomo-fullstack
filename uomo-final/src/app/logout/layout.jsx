import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Logout | Uomo",
  description:
    "Manage your Uomo account, orders, wishlist, addresses, and profile details.",
  robots: { index: false, follow: false },
  openGraph: {
    siteName: "Uomo",
    title: "Logout | Uomo",
    description:
      "Manage your Uomo account, orders, wishlist, addresses, and profile details.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Logout | Uomo",
    description:
      "Manage your Uomo account, orders, wishlist, addresses, and profile details.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
