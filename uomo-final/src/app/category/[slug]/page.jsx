import { notFound, permanentRedirect } from "next/navigation";
import {
  fetchCategoryBySlug,
  fetchProducts,
  fetchSettings,
} from "@/api/serverFetch";
import JsonLd from "@/component/common/JsonLd";
import { defaultShop, shopVariants } from "@/helper/layoutVariants";
import { categoryMetadata } from "@/lib/pageMetadata";
import { categoryPath, productPath } from "@/lib/product";
import { SITE_URL, breadcrumbData, toDescription } from "@/lib/seo";
import ShopVariantView from "@/views/ShopVariantView";

export const generateMetadata = async ({ params }) => {
  const category = await fetchCategoryBySlug((await params).slug);
  return category ? categoryMetadata(category) : {};
};

/** The shop, showing one category. */
const Page = async ({ params, searchParams }) => {
  const { slug } = await params;
  // Filters are read in the browser too; asking for them here makes the first
  // HTML match the address
  await searchParams;
  const category = await fetchCategoryBySlug(slug);
  if (!category) notFound();
  // The API also answers to addresses the category had before
  if (category.slug !== decodeURIComponent(slug)) {
    permanentRedirect(categoryPath(category));
  }
  const [{ appearance }, products] = await Promise.all([
    fetchSettings(),
    fetchProducts({ limit: 24, category: category.title }),
  ]);
  const { _id, title, description } = category;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbData([
            ["Shop", "/shop"],
            [title, categoryPath(category)],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: title,
            url: `${SITE_URL}${categoryPath(category)}`,
            ...(description && { description: toDescription(description) }),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: products.map((product, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: product.title,
                url: `${SITE_URL}${productPath(product)}`,
              })),
            },
          },
        ]}
      />
      <ShopVariantView
        key={_id}
        config={shopVariants[appearance.shopLayout] || defaultShop}
        initialProducts={products}
        category={{ title, slug: category.slug, description }}
      />
    </>
  );
};

export default Page;
