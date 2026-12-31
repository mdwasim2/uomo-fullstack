import { fetchBuiltInPage, fetchJournals } from "@/api/serverFetch";
import PageHeader from "@/component/common/PageHeader";
import PageSections from "@/component/common/PageSections";
import BlogVariant from "@/component/journal/blogPost/BlogVariant";
import { builtInMetadata } from "@/lib/pageMetadata";

export const generateMetadata = builtInMetadata("journal");

const Page = async () => {
  const [journals, page] = await Promise.all([
    fetchJournals(),
    fetchBuiltInPage("journal"),
  ]);
  return (
    <>
      <BlogVariant
        journals={journals}
        title={page?.title}
        header={
          page?.banner?.image || page?.banner?.text || page?.content ? (
            <PageHeader page={page} slug="journal" />
          ) : null
        }
      />
      <PageSections page={page} />
    </>
  );
};

export default Page;
