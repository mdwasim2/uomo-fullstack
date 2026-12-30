import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "FAQ | Uomo",
  description:
    "Find answers to common questions about orders, shipping, payments, and shopping with Uomo.",
  openGraph: {
    siteName: "Uomo",
    title: "FAQ | Uomo",
    description:
      "Find answers to common questions about orders, shipping, payments, and shopping with Uomo.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "FAQ | Uomo",
    description:
      "Find answers to common questions about orders, shipping, payments, and shopping with Uomo.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
