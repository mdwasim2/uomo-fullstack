import RouteLayout from "@/app/_layouts/RouteLayout";

export const metadata = {
  title: "Contact | Uomo",
  description:
    "Get in touch with Uomo for support, inquiries, and customer service assistance.",
  openGraph: {
    siteName: "Uomo",
    title: "Contact | Uomo",
    description:
      "Get in touch with Uomo for support, inquiries, and customer service assistance.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact | Uomo",
    description:
      "Get in touch with Uomo for support, inquiries, and customer service assistance.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <RouteLayout>{children}</RouteLayout>;
};

export default Layout;
