import { Jost } from "next/font/google";
import {
  fetchCategoryTree,
  fetchPages,
  fetchSettings,
} from "@/api/serverFetch";
import JsonLd from "@/component/common/JsonLd";
import { SITE_URL } from "@/lib/seo";
import { SettingsProvider } from "@/lib/settingsContext";
import "../index.css";
import AppChrome from "./AppChrome";
import Providers from "./providers";

const jost = Jost({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-jost",
});

export const generateMetadata = async () => {
  const { store, seo } = await fetchSettings();
  const icon = store.faviconUrl || "/favicon.png";

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo.title || store.name, template: `%s | ${store.name}` },
    description: seo.description,
    icons: { icon, shortcut: icon, apple: icon },
    robots: { index: seo.allowIndexing, follow: seo.allowIndexing },
    verification: {
      ...(seo.googleVerification && { google: seo.googleVerification }),
      ...(seo.bingVerification && {
        other: { "msvalidate.01": seo.bingVerification },
      }),
    },
    openGraph: {
      siteName: store.name,
      type: "website",
      ...(seo.shareImage && { images: [seo.shareImage] }),
    },
    twitter: {
      card: "summary_large_image",
      ...(seo.xHandle && { site: `@${seo.xHandle.replace("@", "")}` }),
    },
  };
};

const isColor = (value) => /^#[0-9a-f]{3,8}$/i.test(value || "");
const fontStack = (name) =>
  name === "Jost" ? "var(--font-jost), sans-serif" : `"${name}", sans-serif`;

/** Colors and fonts chosen in the dashboard replace the ones in index.css. */
const themeStyle = ({ accentColor, inkColor, headingFont, bodyFont }) => ({
  ...(isColor(accentColor) && { "--color-red": accentColor }),
  ...(isColor(inkColor) && { "--color-head": inkColor }),
  ...(headingFont && { "--font-heading": fontStack(headingFont) }),
  ...(bodyFont && { "--font-body": fontStack(bodyFont) }),
});

/** Jost is part of the build; the other choices come from Google Fonts. */
const fontsUrl = ({ headingFont, bodyFont }) => {
  const names = [...new Set([headingFont, bodyFont])].filter(
    (name) => name && name !== "Jost",
  );
  return (
    names.length > 0 &&
    `https://fonts.googleapis.com/css2?${names
      .map((name) => `family=${encodeURIComponent(name)}:wght@400;500;600;700`)
      .join("&")}&display=swap`
  );
};

const RootLayout = async ({ children }) => {
  const [settings, pages, categories] = await Promise.all([
    fetchSettings(),
    fetchPages(),
    fetchCategoryTree(),
  ]);
  const { store, social, appearance } = settings;
  const extraFonts = fontsUrl(appearance);

  return (
    <html lang="en" className={jost.variable} style={themeStyle(appearance)}>
      <body suppressHydrationWarning>
        {extraFonts && (
          <link rel="stylesheet" href={extraFonts} precedence="default" />
        )}
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              name: store.name,
              ...(store.legalName && { legalName: store.legalName }),
              url: SITE_URL,
              ...(store.logoUrl && { logo: store.logoUrl }),
              ...(store.email && { email: store.email }),
              ...(store.phone && { telephone: store.phone }),
              ...(store.address && { address: store.address }),
              sameAs: Object.values(social).filter(Boolean),
            },
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: store.name,
              url: SITE_URL,
              potentialAction: {
                "@type": "SearchAction",
                target: `${SITE_URL}/shop?search={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            },
          ]}
        />
        <Providers>
          <SettingsProvider value={{ settings, pages, categories }}>
            <AppChrome>{children}</AppChrome>
          </SettingsProvider>
        </Providers>
      </body>
    </html>
  );
};

export default RootLayout;
