import { notFound } from "next/navigation";
import { fetchHomeVariantData } from "@/api/serverFetch";
import { homeVariants } from "@/helper/layoutVariants";
import { variantPage } from "@/lib/variantPage";
import HomeVariantView from "@/views/HomeVariantView";

export const { generateStaticParams, generateMetadata } = variantPage(
  homeVariants,
  "variant",
  "Home",
);
export const revalidate = 60;

const Page = async ({ params }) => {
  const { variant } = await params;
  if (!homeVariants[variant]) notFound();
  return (
    <HomeVariantView variant={variant} data={await fetchHomeVariantData()} />
  );
};

export default Page;
