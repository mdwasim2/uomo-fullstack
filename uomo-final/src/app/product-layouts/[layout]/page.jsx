import { notFound } from "next/navigation";
import { productLayouts } from "@/helper/layoutVariants";
import { variantPage } from "@/lib/variantPage";
import ProductLayoutView from "@/views/ProductLayoutView";

export const { generateStaticParams, generateMetadata } = variantPage(
  productLayouts,
  "layout",
  "Product",
);

const Page = async ({ params }) => {
  const { layout } = await params;
  if (!productLayouts[layout]) notFound();
  return <ProductLayoutView layout={layout} />;
};

export default Page;
