import path from "path";

const dashboardUrl =
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:5174";

const api = new URL(
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5000/api",
);

const contentPolicy = (ancestors) => ({
  key: "Content-Security-Policy",
  value: `frame-ancestors ${ancestors}; object-src 'none'; base-uri 'self'`,
});

const nextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Uploads kept on the API's own disk; Cloudinary resizes its own
    remotePatterns: [new URL("/uploads/**", api.origin)],
    // Only while developing: a public server must not fetch private addresses
    dangerouslyAllowLocalIP: ["localhost", "127.0.0.1"].includes(api.hostname),
  },
  experimental: { inlineCss: true },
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
          key: "Strict-Transport-Security",
          value: "max-age=31536000",
        },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
      ],
    },
    {
      // Nobody else may show the store inside their own page
      source: "/:path((?!preview/).*)",
      headers: [contentPolicy("'self'")],
    },
    {
      // The dashboard shows these previews while something is being edited
      source: "/preview/:path*",
      headers: [contentPolicy(`'self' ${new URL(dashboardUrl).origin}`)],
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
