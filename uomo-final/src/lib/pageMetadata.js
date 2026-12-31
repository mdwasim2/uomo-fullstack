import { fetchBuiltInPage, fetchSettings } from "@/api/serverFetch";
import { BUILT_IN_PAGES } from "./builtInPages";
import { categoryPath } from "./product";
import { toDescription } from "./seo";

/**
 * Metadata for one page. The root layout adds the store name to the title. The
 * sharing tags are complete here, since Next does not merge them with the
 * layout's.
 */
export const pageMetadata = async ({
  title,
  description,
  path,
  image,
  type = "website",
  noindex,
}) => {
  const { store, seo } = await fetchSettings();
  const shareImage = image || seo.shareImage;
  return {
    title,
    ...(description && { description }),
    ...(path && { alternates: { canonical: path } }),
    ...(noindex && { robots: { index: false, follow: true } }),
    openGraph: {
      title,
      description,
      type,
      siteName: store.name,
      ...(path && { url: path }),
      ...(shareImage && { images: [shareImage] }),
    },
  };
};

/** generateMetadata for a page listed in lib/builtInPages.js. */
export const builtInMetadata = (slug) => async () => {
  const page = await fetchBuiltInPage(slug);
  const { title, description } = BUILT_IN_PAGES[slug];
  return pageMetadata({
    title: page?.seo?.title || page?.title || title,
    description: page?.seo?.description || description,
    path: `/${slug}`,
    image: page?.seo?.image || page?.banner?.image,
  });
};

export const categoryMetadata = (category) =>
  pageMetadata({
    title: category.seo?.title || category.title,
    description:
      category.seo?.description ||
      toDescription(category.description) ||
      category.subtitle ||
      `Shop ${category.title} by size, color and price.`,
    path: categoryPath(category),
    image: category.image,
  });
