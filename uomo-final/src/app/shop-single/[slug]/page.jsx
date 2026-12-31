import { notFound } from "next/navigation";
import {
  fetchCategories,
  fetchProductBySlug,
  fetchSettings,
} from "@/api/serverFetch";
import JsonLd from "@/component/common/JsonLd";
import ProductDetails from "@/component/shopMain/shopSingle/ProductDetails";
import {
  categoryPath,
  findCategory,
  isSoldOut,
  priceOf,
  productPath,
} from "@/lib/product";
import { pageMetadata } from "@/lib/pageMetadata";
import { SITE_URL, breadcrumbData, toDescription } from "@/lib/seo";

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
const structuredData = (product, category) => {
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
    breadcrumbData([
      ["Shop", "/shop"],
      ...(category ? [[category.title, categoryPath(category)]] : []),
      [product.title, productPath(product)],
    ]),
  ];
};

const Page = async ({ params }) => {
  const { slug } = await params;
  const [product, { appearance }, categories] = await Promise.all([
    fetchProductBySlug(slug),
    fetchSettings(),
    fetchCategories(),
  ]);
  if (!product) notFound();

  return (
    <>
      <JsonLd
        data={structuredData(
          product,
          findCategory(categories, product.category),
        )}
      />
      <ProductDetails
        key={product.id}
        product={product}
        layout={appearance.productLayout}
      />
    </>
  );
};

export default Page;
