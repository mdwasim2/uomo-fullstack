"use client";

import { usePathname } from "next/navigation";
import CookieConsent from "@/component/common/CookieConsent";
import Tracking from "@/component/common/Tracking";
import WebVitals from "@/component/common/WebVitals";
import Footer from "@/component/common/Footer";
import NewsletterPopup from "@/component/common/Newsletterpopup";
import Toaster from "@/component/common/Toaster";
import Announcement from "@/component/common/header/Announcement";
import BottomNavMobile from "@/component/common/header/BottomNavMobile";
import Header from "@/component/common/header/Header";

const AppChrome = ({ children }) => {
  const pathname = usePathname();

  // The dashboard shows this route in its homepage editor
  if (pathname.startsWith("/preview")) return children;

  return (
    <>
      <a
        href="#content"
        className="btn fixed left-4 top-4 z-[1400] -translate-y-24 focus:translate-y-0"
      >
        Skip to content
      </a>
      <Announcement />
      <Header />
      <main id="content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <BottomNavMobile />
      <CookieConsent />
      {pathname === "/" && <NewsletterPopup />}
      <Toaster />
      <Tracking />
      <WebVitals />
    </>
  );
};

export default AppChrome;
