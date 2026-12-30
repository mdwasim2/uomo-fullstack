"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/lib/settingsContext";
import NewsletterForm from "./NewsletterForm";
import Sheet from "./Sheet";

const SEEN_KEY = "uomo-newsletter-popup-seen";
const DELAY = 15000;

/** Shown once per browser, when switched on in the dashboard. */
const NewsletterPopup = () => {
  const { appearance, footer } = useSettings();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!appearance.showNewsletterPopup || localStorage.getItem(SEEN_KEY)) {
      return undefined;
    }
    const timer = setTimeout(() => {
      // Never on top of the cart, the menu or the search
      if (document.querySelector("dialog[open]")) return;
      localStorage.setItem(SEEN_KEY, "true");
      setIsOpen(true);
    }, DELAY);
    return () => clearTimeout(timer);
  }, [appearance.showNewsletterPopup]);

  return (
    <Sheet
      open={isOpen}
      onClose={() => setIsOpen(false)}
      title="Subscribe to our newsletter"
      side="center"
    >
      <div className="p-6">
        <p className="pb-6 texts_16_regular text-head">
          {footer.newsletterText || "New arrivals and offers, by email."}
        </p>
        <NewsletterForm source="popup" />
      </div>
    </Sheet>
  );
};

export default NewsletterPopup;
