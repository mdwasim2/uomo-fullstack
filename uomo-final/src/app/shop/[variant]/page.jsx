import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fetchProducts } from "@/api/serverFetch";
import { shopVariants } from "@/helper/layoutVariants";
import { variantPage } from "@/lib/variantPage";
import ShopVariantView from "@/views/ShopVariantView";

export const { generateStaticParams, generateMetadata } = variantPage(
  shopVariants,
  "variant",
  "Shop",
);

const Page = async ({ params }) => {
  const { variant } = await params;
  if (!shopVariants[variant]) notFound();
  return (
    <Suspense>
      <ShopVariantView
        config={shopVariants[variant]}
        initialProducts={await fetchProducts({ limit: 24 })}
      />
    </Suspense>
  );
};

export default Page;
