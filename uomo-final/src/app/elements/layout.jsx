import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Elements | Uomo",
  description:
    "Browse Uomo editorial elements including journal posts and terms information.",
  openGraph: {
    siteName: "Uomo",
    title: "Elements | Uomo",
    description:
      "Browse Uomo editorial elements including journal posts and terms information.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Elements | Uomo",
    description:
      "Browse Uomo editorial elements including journal posts and terms information.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
