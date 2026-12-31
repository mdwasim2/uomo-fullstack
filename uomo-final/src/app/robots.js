import { fetchSettings } from "@/api/serverFetch";
import { SITE_URL } from "@/lib/seo";

const robots = async () => {
  const { seo } = await fetchSettings();
  if (!seo.allowIndexing) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/preview", "/reset-password"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
};

export default robots;
