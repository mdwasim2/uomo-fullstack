"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import useHydrated from "@/coustomHook/useHydrated";
import { usePublishedPages, useSettings } from "@/lib/settingsContext";
import useConsentStore, { hasTracking } from "@/store/consent";

const ACCEPTED_KEY = "uomo-cookie-consent-accepted";

const wasAccepted = () => {
  try {
    return localStorage.getItem(ACCEPTED_KEY) === "true";
  } catch {
    return true;
  }
};

const CookieConsent = () => {
  const isHydrated = useHydrated();
  const [isClosed, setIsClosed] = useState(false);
  const policy = usePublishedPages().find(({ slug }) =>
    /privacy|cookie/.test(slug),
  );

  const settings = useSettings();
  const { allowsTracking, answer } = useConsentStore();
  // An earlier "OK" was about signing in and the cart, not about measuring
  const mustAsk =
    hasTracking(settings) &&
    settings.tracking.askConsent &&
    allowsTracking === null;

  if (!isHydrated || (!mustAsk && (isClosed || wasAccepted()))) return null;

  const accept = () => {
    try {
      localStorage.setItem(ACCEPTED_KEY, "true");
    } catch {
      // Without storage the notice returns on the next visit
    }
    setIsClosed(true);
  };

  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-[780] flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-footer bg-white px-4 py-3 lg:bottom-0"
    >
      <p className="texts_14_regular text-head">
        We use cookies to keep you signed in and remember your cart.
        {mustAsk &&
          " With your permission, we also measure how the site is used."}
        {policy && (
          <>
            {" "}
            <Link
              to={`/${policy.slug}`}
              className="underline underline-offset-4"
            >
              {policy.title}
            </Link>
          </>
        )}
      </p>
      {mustAsk ? (
        <div className="flex gap-3">
          {[
            ["Decline", false],
            ["Allow", true],
          ].map(([label, value]) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                answer(value);
                accept();
              }}
              className="btn btn-outline min-h-10 px-6"
            >
              {label}
            </button>
          ))}
        </div>
      ) : (
        <button type="button" onClick={accept} className="btn min-h-10 px-6">
          OK
        </button>
      )}
    </section>
  );
};

export default CookieConsent;
