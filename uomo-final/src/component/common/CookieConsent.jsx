import React from "react";
import Link from "next/link";

export const COOKIE_CONSENT_KEY = "uomo-cookie-consent-accepted";

const CookieConsent = ({ onAccept }) => {
  const handleAccept = () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    }

    if (typeof onAccept === "function") {
      onAccept();
    }
  };

  return (
    <div className="fixed bottom-[calc(88px+env(safe-area-inset-bottom))] right-3 z-[1200] w-[calc(100%-24px)] rounded bg-head p-4 shadow-[0_8px_32px_rgba(0,0,0,0.25)] sm:bottom-6 sm:right-6 sm:w-[300px] sm:p-6">
      <p className="mb-4 text-white/90 texts_14_regular sm:mb-5">
        In order to provide you a personalized shopping experience, our site
        uses cookies. By continuing to use this site, you are agreeing to our{" "}
        <Link
          href="/elements/terms"
          className="cursor-pointer text-white underline underline-offset-2 transition-colors duration-200 texts_14_regular hover:text-white/70"
        >
          cookie policy.
        </Link>
      </p>

      <button
        type="button"
        onClick={handleAccept}
        className="w-full rounded bg-second/30 py-3 font-semibold uppercase tracking-[2px] text-white transition-colors duration-200 texts_13_regular hover:bg-second/50 sm:py-[14px]"
      >
        Accept
      </button>
    </div>
  );
};

export default CookieConsent;
