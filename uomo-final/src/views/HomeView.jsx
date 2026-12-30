"use client";

import CookieConsent, {
    COOKIE_CONSENT_KEY,
} from "@/component/common/CookieConsent";
import NewsletterPopup from "@/component/common/Newsletterpopup";
import Banner from "@/component/layouts/home/Banner";
import dynamic from "next/dynamic";
import { Suspense, useEffect, useState } from "react";

const Collection = dynamic(() => import("@/component/layouts/home/Collection"), {
  loading: () => <div className="h-48 w-full animate-pulse bg-gray-100" />,
});
const LazyProducts = dynamic(() => import("@/component/layouts/home/Products"), {
  loading: () => <div className="mt-10 h-72 w-full animate-pulse bg-gray-100" />,
});
const Countdown = dynamic(() => import("@/component/layouts/home/Countdown"), {
  loading: () => <div className="h-32 w-full animate-pulse bg-gray-100" />,
});
const Feature = dynamic(() => import("@/component/layouts/home/Feature"), {
  loading: () => <div className="h-40 w-full animate-pulse bg-gray-100" />,
});
const LimitedEdition = dynamic(
  () => import("@/component/layouts/home/LimitedEdition"),
  {
    loading: () => <div className="h-64 w-full animate-pulse bg-gray-100" />,
  },
);
const Uomo = dynamic(() => import("@/component/layouts/home/Uomo"), {
  loading: () => <div className="h-52 w-full animate-pulse bg-gray-100" />,
});
const Support = dynamic(() => import("@/component/layouts/home/Support"), {
  loading: () => <div className="h-32 w-full animate-pulse bg-gray-100" />,
});

const NEWSLETTER_POPUP_SEEN_KEY = "uomo-newsletter-popup-seen";

const HomeView = ({
  homeProducts = [],
  topProducts = [],
  limitedEditions = [],
  banners,
  springCollections,
  categories,
}) => {
  const [showNewsletter, setShowNewsletter] = useState(false);
  const [showCookie, setShowCookie] = useState(false);

  useEffect(() => {
    const hasSeenNewsletterPopup =
      typeof window !== "undefined" &&
      window.localStorage.getItem(NEWSLETTER_POPUP_SEEN_KEY) === "true";
    const hasAcceptedCookiePopup =
      typeof window !== "undefined" &&
      window.localStorage.getItem(COOKIE_CONSENT_KEY) === "true";

    let newsletterTimer;
    let cookieTimer;

    if (!hasSeenNewsletterPopup) {
      newsletterTimer = setTimeout(() => {
        window.localStorage.setItem(NEWSLETTER_POPUP_SEEN_KEY, "true");
        setShowNewsletter(true);
      }, 3000);
    }

    if (!hasAcceptedCookiePopup) {
      cookieTimer = setTimeout(() => {
        setShowCookie(true);
      }, 10000);
    }

    return () => {
      if (newsletterTimer) {
        clearTimeout(newsletterTimer);
      }
      if (cookieTimer) {
        clearTimeout(cookieTimer);
      }
    };
  }, []);

  return (
    <>
      {showNewsletter && <NewsletterPopup />}
      {showCookie && <CookieConsent onAccept={() => setShowCookie(false)} />}
      <Banner initialBanners={banners} />
      <Suspense fallback={<div className="h-48 w-full animate-pulse bg-gray-100" />}>
        <Collection initialCategories={categories} />
      </Suspense>
      <LazyProducts initialProducts={homeProducts} topProducts={topProducts} />
      <Suspense fallback={<div className="h-32 w-full animate-pulse bg-gray-100" />}>
        <Countdown initialData={springCollections} />
      </Suspense>
      <Suspense fallback={<div className="h-40 w-full animate-pulse bg-gray-100" />}>
        <Feature products={homeProducts} />
      </Suspense>
      <Suspense fallback={<div className="h-64 w-full animate-pulse bg-gray-100" />}>
        <LimitedEdition
          initialLimitedEditions={limitedEditions}
          fallbackProducts={homeProducts}
        />
      </Suspense>
      <Suspense fallback={<div className="h-52 w-full animate-pulse bg-gray-100" />}>
        <Uomo products={homeProducts} />
      </Suspense>
      <Suspense fallback={<div className="h-32 w-full animate-pulse bg-gray-100" />}>
        <Support />
      </Suspense>
    </>
  );
};

export default HomeView;
