/**
 * Used only when the API cannot be reached, so the site still has a menu.
 * The real values are edited in the dashboard.
 */
export const defaultSettings = {
  store: {
    name: "Uomo",
    logoUrl: "",
    faviconUrl: "",
    email: "",
    phone: "",
    address: "",
    hours: "",
    legalName: "",
    registration: "",
  },
  announcement: { enabled: false, text: "", url: "" },
  appearance: {
    accentColor: "#d6001c",
    inkColor: "#222222",
    headingFont: "Jost",
    bodyFont: "Jost",
    shopLayout: 0,
    productLayout: 1,
    showNewsletterPopup: false,
  },
  header: {
    sticky: true,
    showSearch: true,
    showWishlist: true,
    menu: [
      { label: "Home", url: "/", showCategories: false, children: [] },
      { label: "Shop", url: "/shop", showCategories: true, children: [] },
      {
        label: "Contact",
        url: "/contact",
        showCategories: false,
        children: [],
      },
    ],
  },
  footer: {
    columns: [],
    showNewsletter: false,
    newsletterText: "",
    showPaymentIcons: false,
    copyright: "",
  },
  social: {},
  seo: {
    title: "Uomo",
    description: "",
    shareImage: "",
    allowIndexing: true,
    googleVerification: "",
    bingVerification: "",
    xHandle: "",
  },
  tracking: {
    googleAnalyticsId: "",
    googleTagManagerId: "",
    metaPixelId: "",
    askConsent: true,
  },
  checkout: {
    payments: [],
    guestCheckout: true,
    returnsEnabled: false,
    returnWindowDays: 14,
  },
  delivery: {},
};
