import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "About | Uomo",
  description:
    "Learn more about Uomo, our brand story, collections, and design approach.",
  openGraph: {
    siteName: "Uomo",
    title: "About | Uomo",
    description:
      "Learn more about Uomo, our brand story, collections, and design approach.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "About | Uomo",
    description:
      "Learn more about Uomo, our brand story, collections, and design approach.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
