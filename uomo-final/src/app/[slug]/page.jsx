import { notFound, permanentRedirect } from "next/navigation";
import { fetchPage } from "@/api/serverFetch";
import CmsPage from "@/component/common/CmsPage";
import JsonLd from "@/component/common/JsonLd";
import { pageMetadata } from "@/lib/pageMetadata";
import { breadcrumbData, toDescription } from "@/lib/seo";

export const generateStaticParams = () => [];

export const generateMetadata = async ({ params }) => {
  const page = await fetchPage((await params).slug);
  if (!page) return {};
  return pageMetadata({
    title: page.seo?.title || page.title,
    description:
      page.seo?.description || page.banner?.text || toDescription(page.content),
    path: `/${page.slug}`,
    image: page.seo?.image || page.banner?.image,
    noindex: page.isListed === false,
  });
};

/** Pages written in the dashboard: terms, privacy and any others. */
const Page = async ({ params }) => {
  const { slug } = await params;
  const page = await fetchPage(slug);
  if (!page) notFound();
  // The API also answers to addresses the page had before
  if (page.slug !== decodeURIComponent(slug))
    permanentRedirect(`/${page.slug}`);

  return (
    <>
      <JsonLd data={breadcrumbData([[page.title, `/${page.slug}`]])} />
      <CmsPage page={page} />
    </>
  );
};

export default Page;
