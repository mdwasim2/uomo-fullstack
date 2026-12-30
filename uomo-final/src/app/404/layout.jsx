import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Page Not Found | Uomo",
  description: "The page you are looking for could not be found on Uomo.",
  robots: { index: false, follow: false },
  openGraph: {
    siteName: "Uomo",
    title: "Page Not Found | Uomo",
    description: "The page you are looking for could not be found on Uomo.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Page Not Found | Uomo",
    description: "The page you are looking for could not be found on Uomo.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
