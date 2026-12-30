import { notFound } from "next/navigation";
import { fetchJournals } from "@/api/serverFetch";
import BlogVariant from "@/component/journal/blogPost/BlogVariant";
import { blogVariants } from "@/helper/layoutVariants";
import { variantPage } from "@/lib/variantPage";

export const { generateStaticParams, generateMetadata } = variantPage(
  blogVariants,
  "variant",
  "Journal",
);

const Page = async ({ params }) => {
  const { variant } = await params;
  if (!blogVariants[variant]) notFound();
  return (
    <BlogVariant
      layout={blogVariants[variant].layout}
      journals={await fetchJournals()}
    />
  );
};

export default Page;
