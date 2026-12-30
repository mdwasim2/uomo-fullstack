import path from "path";

const dashboardUrl =
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:5174";

const nextConfig = {
  poweredByHeader: false,
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": path.resolve("./src"),
      "react-router-dom": path.resolve("./src/lib/router-compat.jsx"),
    };

    return config;
  },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
      ],
    },
    {
      // Nobody else may show the store inside their own page
      source: "/:path((?!preview/).*)",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
      ],
    },
    {
      // The dashboard shows the homepage preview while it is being edited
      source: "/preview/:path*",
      headers: [
        {
          key: "Content-Security-Policy",
          value: `frame-ancestors 'self' ${new URL(dashboardUrl).origin}`,
        },
      ],
    },
  ],
  // Addresses used by earlier versions of the site
  redirects: async () =>
    [
      ["/elements/terms", "/terms"],
      ["/elements/blog-posts", "/journal"],
      ["/elements/blog/:slug", "/journal/:slug"],
      ["/privacy-policy", "/privacy"],
      ["/logout", "/dashboard"],
      ["/dashboard/downloads", "/dashboard"],
      ["/dashboard/partner-companies", "/dashboard"],
    ].map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    })),
};

export default nextConfig;
