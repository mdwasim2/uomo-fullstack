import { notFound } from "next/navigation";
import { fetchProductBySlug, fetchProducts } from "@/api/serverFetch";
import EmptyState from "@/component/common/EmptyState";
import ProductDetails from "@/component/shopMain/shopSingle/ProductDetails";
import { productLayouts } from "@/helper/layoutVariants";
import { variantPage } from "@/lib/variantPage";

export const { generateStaticParams, generateMetadata } = variantPage(
  productLayouts,
  "layout",
  "Product",
);

// Shows the layout with the product that has the most pictures
const Page = async ({ params }) => {
  const { layout } = await params;
  if (!productLayouts[layout]) notFound();

  const [best] = (await fetchProducts()).sort(
    (a, b) => b.images.length - a.images.length,
  );
  const product = best && (await fetchProductBySlug(best.slug));
  if (!product) {
    return (
      <EmptyState
        title="No products yet"
        text="Add one in the dashboard to see this layout."
      />
    );
  }
  return <ProductDetails product={product} layout={layout} />;
};

export default Page;
