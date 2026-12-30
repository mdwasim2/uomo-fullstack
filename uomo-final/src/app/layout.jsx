import { Jost } from "next/font/google";
import "../index.css";
import AppChrome from "./AppChrome";
import Providers from "./providers";

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: "Uomo | Fashion, Accessories and Lifestyle",
  description:
    "Shop Uomo for elevated fashion, fresh collections, featured products, and modern lifestyle essentials.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    siteName: "Uomo",
    title: "Uomo | Fashion, Accessories and Lifestyle",
    description:
      "Shop Uomo for elevated fashion, fresh collections, featured products, and modern lifestyle essentials.",
    type: "website",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Uomo | Fashion, Accessories and Lifestyle",
    description:
      "Shop Uomo for elevated fashion, fresh collections, featured products, and modern lifestyle essentials.",
    images: ["/favicon.png"],
  },
};

const jost = Jost({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-jost",
});

const RootLayout = ({ children }) => {
  return (
    <html lang="en" className={jost.variable}>
      <body suppressHydrationWarning>
        <Providers>
          <AppChrome>{children}</AppChrome>
        </Providers>
      </body>
    </html>
  );
};

export default RootLayout;
