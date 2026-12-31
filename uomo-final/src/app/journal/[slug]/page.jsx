import { notFound } from "next/navigation";
import {
  fetchJournalBySlug,
  fetchJournals,
  fetchSettings,
} from "@/api/serverFetch";
import JsonLd from "@/component/common/JsonLd";
import SingleBlog from "@/component/journal/SingleBlog";
import { pageMetadata } from "@/lib/pageMetadata";
import { SITE_URL, breadcrumbData, toDescription } from "@/lib/seo";

export const generateStaticParams = () => [];

export const generateMetadata = async ({ params }) => {
  const post = await fetchJournalBySlug((await params).slug);
  if (!post) return {};
  return pageMetadata({
    title: post.seo?.title || post.title,
    description:
      post.seo?.description || post.excerpt || toDescription(post.content),
    path: `/journal/${post.slug}`,
    image: post.coverImage,
    type: "article",
  });
};

const Page = async ({ params }) => {
  const { slug } = await params;
  const [post, posts, { store }] = await Promise.all([
    fetchJournalBySlug(slug),
    fetchJournals(),
    fetchSettings(),
  ]);
  if (!post) notFound();

  return (
    <>
      <JsonLd
        data={[
          breadcrumbData([
            ["Journal", "/journal"],
            [post.title, `/journal/${post.slug}`],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            image: post.coverImage || undefined,
            datePublished: post.publishedAt || post.createdAt,
            dateModified: post.updatedAt,
            author: post.author
              ? { "@type": "Person", name: post.author }
              : { "@type": "Organization", name: store.name },
            mainEntityOfPage: `${SITE_URL}/journal/${post.slug}`,
          },
        ]}
      />
      <SingleBlog
        post={post}
        related={posts.filter((item) => item._id !== post._id).slice(0, 3)}
      />
    </>
  );
};

export default Page;
