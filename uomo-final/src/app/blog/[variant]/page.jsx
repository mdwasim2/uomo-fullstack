import { notFound } from "next/navigation";
import BlogVariant from "@/component/journal/blogPost/BlogVariant";
import { blogVariants } from "@/helper/layoutVariants";
import { variantPage } from "@/lib/variantPage";

export const { generateStaticParams, generateMetadata } = variantPage(
  blogVariants,
  "variant",
  "Blog",
);

const Page = async ({ params }) => {
  const { variant } = await params;
  if (!blogVariants[variant]) notFound();
  return <BlogVariant layout={blogVariants[variant].layout} />;
};

export default Page;
