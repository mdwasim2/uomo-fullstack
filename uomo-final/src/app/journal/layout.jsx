import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Journal | Uomo",
  description:
    "Read Uomo journal stories, style inspiration, campaign highlights, and editorial updates.",
  openGraph: {
    siteName: "Uomo",
    title: "Journal | Uomo",
    description:
      "Read Uomo journal stories, style inspiration, campaign highlights, and editorial updates.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Journal | Uomo",
    description:
      "Read Uomo journal stories, style inspiration, campaign highlights, and editorial updates.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
