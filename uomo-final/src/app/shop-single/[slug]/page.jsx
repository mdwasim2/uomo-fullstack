import { notFound } from "next/navigation";
import { fetchProductBySlug, fetchSettings } from "@/api/serverFetch";
import JsonLd from "@/component/common/JsonLd";
import ProductDetails from "@/component/shopMain/shopSingle/ProductDetails";
import { isSoldOut, priceOf, productPath, shopPath } from "@/lib/product";
import { SITE_URL, pageMetadata, toDescription } from "@/lib/seo";

export const generateStaticParams = () => [];

export const generateMetadata = async ({ params }) => {
  const product = await fetchProductBySlug((await params).slug);
  if (!product) return {};
  return pageMetadata({
    title: product.seo?.title || product.title,
    description: product.seo?.description || toDescription(product.description),
    path: productPath(product),
    image: product.thumbnail,
  });
};

/** Lets search engines show the price, stock and rating. */
const structuredData = (product) => {
  const url = `${SITE_URL}${productPath(product)}`;
  const prices = product.variants.length
    ? product.variants.map((variant) => priceOf(product, variant))
    : [product.price];

  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.title,
      image: product.images,
      description: toDescription(product.description, 5000),
      ...(product.sku && { sku: product.sku }),
      ...(product.brand && {
        brand: { "@type": "Brand", name: product.brand },
      }),
      ...(product.reviewCount > 0 && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: product.rating,
          reviewCount: product.reviewCount,
        },
      }),
      offers: {
        "@type": "AggregateOffer",
        url,
        priceCurrency: "BDT",
        lowPrice: Math.min(...prices),
        highPrice: Math.max(...prices),
        offerCount: prices.length,
        availability: `https://schema.org/${isSoldOut(product) ? "OutOfStock" : "InStock"}`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Shop", `${SITE_URL}/shop`],
        ...(product.category
          ? [
              [
                product.category,
                `${SITE_URL}${shopPath({ category: product.category })}`,
              ],
            ]
          : []),
        [product.title, url],
      ].map(([name, item], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item,
      })),
    },
  ];
};

const Page = async ({ params }) => {
  const { slug } = await params;
  const [product, { appearance }] = await Promise.all([
    fetchProductBySlug(slug),
    fetchSettings(),
  ]);
  if (!product) notFound();

  return (
    <>
      <JsonLd data={structuredData(product)} />
      <ProductDetails
        key={product.id}
        product={product}
        layout={appearance.productLayout}
      />
    </>
  );
};

export default Page;
