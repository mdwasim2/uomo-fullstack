import DashboardClientLayout from "./DashboardClientLayout";

export const metadata = {
  title: "My Account | Uomo",
  description:
    "Manage your Uomo account, orders, wishlist, addresses, and profile details.",
  openGraph: {
    siteName: "Uomo",
    title: "My Account | Uomo",
    description:
      "Manage your Uomo account, orders, wishlist, addresses, and profile details.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "My Account | Uomo",
    description:
      "Manage your Uomo account, orders, wishlist, addresses, and profile details.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <DashboardClientLayout>{children}</DashboardClientLayout>;
};

export default Layout;
