import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Login or Register | Uomo",
  description:
    "Sign in to your Uomo account or create a new one to manage orders and save your details.",
  openGraph: {
    siteName: "Uomo",
    title: "Login or Register | Uomo",
    description:
      "Sign in to your Uomo account or create a new one to manage orders and save your details.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Login or Register | Uomo",
    description:
      "Sign in to your Uomo account or create a new one to manage orders and save your details.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
