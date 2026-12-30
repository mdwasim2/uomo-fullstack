import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Lookbook | Uomo",
  description:
    "View the Uomo lookbook for seasonal outfits, styling direction, and visual campaign edits.",
  openGraph: {
    siteName: "Uomo",
    title: "Lookbook | Uomo",
    description:
      "View the Uomo lookbook for seasonal outfits, styling direction, and visual campaign edits.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lookbook | Uomo",
    description:
      "View the Uomo lookbook for seasonal outfits, styling direction, and visual campaign edits.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
