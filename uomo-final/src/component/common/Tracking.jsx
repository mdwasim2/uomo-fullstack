"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import useHydrated from "@/coustomHook/useHydrated";
import { useSettings } from "@/lib/settingsContext";
import useConsentStore, { hasTracking } from "@/store/consent";

/**
 * The measuring tools set up in the dashboard. Nothing is loaded before the
 * visitor agrees, unless the store turned the question off. The API only
 * accepts ids in the exact form these tools use, so they are safe in scripts.
 */
const Tracking = () => {
  const settings = useSettings();
  const isHydrated = useHydrated();
  const allowsTracking = useConsentStore((state) => state.allowsTracking);
  const pathname = usePathname();
  const lastPath = useRef(pathname);

  useEffect(() => {
    // Google follows page changes by itself; Meta has to be told
    if (lastPath.current !== pathname) window.fbq?.("track", "PageView");
    lastPath.current = pathname;
  }, [pathname]);

  if (!hasTracking(settings)) return null;
  const {
    askConsent,
    googleAnalyticsId: ga,
    googleTagManagerId: gtm,
    metaPixelId: pixel,
  } = settings.tracking;
  if (!isHydrated || (askConsent && !allowsTracking)) return null;

  return (
    <>
      {ga && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga}`}
            strategy="lazyOnload"
          />
          <Script id="google-analytics" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${ga}");`}
          </Script>
        </>
      )}
      {gtm && (
        <>
          <Script id="google-tag-manager" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});`}
          </Script>
          <Script
            src={`https://www.googletagmanager.com/gtm.js?id=${gtm}`}
            strategy="lazyOnload"
          />
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="lazyOnload">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init","${pixel}");fbq("track","PageView");`}
        </Script>
      )}
    </>
  );
};

export default Tracking;
