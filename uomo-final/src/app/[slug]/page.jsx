import { notFound } from "next/navigation";
import { fetchPage } from "@/api/serverFetch";
import RichPage from "@/component/common/RichPage";
import { pageMetadata, toDescription } from "@/lib/seo";

export const generateStaticParams = () => [];

export const generateMetadata = async ({ params }) => {
  const page = await fetchPage((await params).slug);
  if (!page) return {};
  return pageMetadata({
    title: page.seo?.title || page.title,
    description: page.seo?.description || toDescription(page.content),
    path: `/${page.slug}`,
    noindex: page.isListed === false,
  });
};

/** Pages written in the dashboard: about, terms, privacy and any others. */
const Page = async ({ params }) => {
  const page = await fetchPage((await params).slug);
  if (!page) notFound();
  return <RichPage title={page.title} html={page.content} />;
};

export default Page;
