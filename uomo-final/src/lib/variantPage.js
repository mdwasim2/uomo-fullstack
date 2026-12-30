// Shared generateStaticParams/generateMetadata for the numbered layout pages.
export const variantPage = (variants, param, label) => ({
  generateStaticParams: () =>
    Object.keys(variants).map((id) => ({ [param]: id })),
  generateMetadata: async ({ params }) => {
    const variant = variants[(await params)[param]];
    return {
      title: variant ? `${label}: ${variant.name} | Uomo` : "Uomo",
      // Alternative layouts repeat the main pages, so keep them out of search
      robots: { index: false, follow: true },
    };
  },
});
