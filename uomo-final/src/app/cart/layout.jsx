import CartClientLayout from "./CartClientLayout";

export const metadata = {
  title: "Checkout | Uomo",
  description:
    "Review your cart, complete checkout, and place your order securely with Uomo.",
  openGraph: {
    siteName: "Uomo",
    title: "Checkout | Uomo",
    description:
      "Review your cart, complete checkout, and place your order securely with Uomo.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Checkout | Uomo",
    description:
      "Review your cart, complete checkout, and place your order securely with Uomo.",
    images: ["/favicon.png"],
  },
};

const Layout = ({ children }) => {
  return <CartClientLayout>{children}</CartClientLayout>;
};

export default Layout;
