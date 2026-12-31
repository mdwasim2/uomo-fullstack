"use client";

import { FiArrowUp } from "react-icons/fi";
import { Link } from "react-router-dom";
import { usePublishedPages, useSettings } from "@/lib/settingsContext";
import useConsentStore, { hasTracking } from "@/store/consent";
import Container from "./Container";
import Logo from "./Logo";
import NewsletterForm from "./NewsletterForm";
import SocialLinks from "./SocialLinks";

const headingClass = "pb-4 texts_18_medium text-head lg:pb-6";
const linkClass = "block py-2 texts_14_regular text-head hover:text-red";

const Footer = () => {
  const settings = useSettings();
  const { store, footer, checkout } = settings;
  const askAgain = useConsentStore((state) => state.askAgain);
  const payments = checkout.payments.filter(({ enabled }) => enabled);
  const linked = new Set(
    footer.columns.flatMap(({ links }) => links.map(({ url }) => url)),
  );
  // Policies and other pages reach the footer when they are published, unless
  // a column already links to them
  const pages = usePublishedPages().filter(
    ({ slug, isListed }) => isListed !== false && !linked.has(`/${slug}`),
  );

  return (
    <footer className="bg-secondbg pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0">
      <Container>
        <div className="grid gap-12 py-12 lg:grid-cols-[1.3fr_3fr_1.6fr] lg:gap-10 lg:py-20">
          <div>
            <Logo />
            <address className="space-y-4 pb-6 pt-6 not-italic texts_14_regular text-head">
              {store.address && (
                <p className="max-w-[260px] whitespace-pre-line">
                  {store.address}
                </p>
              )}
              {(store.email || store.phone) && (
                <p className="font-medium">
                  {store.email && (
                    <a
                      href={`mailto:${store.email}`}
                      className="block w-fit hover:text-red"
                    >
                      {store.email}
                    </a>
                  )}
                  {store.phone && (
                    <a
                      href={`tel:${store.phone}`}
                      className="block w-fit hover:text-red"
                    >
                      {store.phone}
                    </a>
                  )}
                </p>
              )}
              {store.hours && (
                <p className="whitespace-pre-line text-second">{store.hours}</p>
              )}
            </address>
            <SocialLinks />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footer.columns.map(({ title, links }) => (
              <div key={title}>
                <h2 className={headingClass}>{title}</h2>
                <ul>
                  {links.map(({ label, url }) => (
                    <li key={label + url}>
                      <Link to={url} className={linkClass}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {footer.showNewsletter && (
            <div>
              <h2 className={headingClass}>Subscribe</h2>
              {footer.newsletterText && (
                <p className="pb-4 texts_14_regular text-head">
                  {footer.newsletterText}
                </p>
              )}
              <NewsletterForm source="footer" />
              {footer.showPaymentIcons && payments.length > 0 && (
                <p className="pt-4 texts_14_regular text-second">
                  Pay with {payments.map(({ label }) => label).join(", ")}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-[#d4d4d4] py-6 texts_14_regular text-second">
          <p>
            {footer.copyright || (
              <span suppressHydrationWarning>
                © {new Date().getFullYear()} {store.name}
              </span>
            )}
            {(store.legalName || store.registration) && (
              <span className="block">
                {[store.legalName, store.registration]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            )}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {pages.map(({ slug, title }) => (
              <li key={slug}>
                <Link to={`/${slug}`} className="block py-1 hover:text-head">
                  {title}
                </Link>
              </li>
            ))}
            {hasTracking(settings) && settings.tracking.askConsent && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    askAgain();
                    // Scripts already running stop only with a fresh page
                    window.location.reload();
                  }}
                  className="block py-1 hover:text-head"
                >
                  Cookie choices
                </button>
              </li>
            )}
          </ul>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 py-1 hover:text-head"
          >
            Back to top <FiArrowUp size={16} />
          </button>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
