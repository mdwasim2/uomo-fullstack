import { fetchJournals } from "@/api/serverFetch";
import BlogVariant from "@/component/journal/blogPost/BlogVariant";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Journal",
  description: "Stories, styling and news from the store.",
  path: "/journal",
});

const Page = async () => <BlogVariant journals={await fetchJournals()} />;

export default Page;
