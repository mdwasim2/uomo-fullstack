import { Link } from "react-router-dom";
import Breadcrumbs from "@/component/common/Breadcrumbs";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import { formatDate } from "@/lib/date";
import PostCard from "./blogPost/PostCard";

const SingleBlog = ({ post, related }) => (
  <Container className="pb-16 pt-6 lg:pb-24 lg:pt-10">
    <Breadcrumbs items={[["Journal", "/journal"], [post.title]]} />
    <article>
      <header className="mx-auto max-w-[760px] pb-8 pt-8 lg:pb-12 lg:pt-14">
        <h1 className="text-[clamp(30px,4vw,48px)] font-bold leading-[1.15] text-head">
          {post.title}
        </h1>
        <p className="pt-3 texts_16_regular text-second">
          {[
            post.author,
            formatDate(post.publishedAt || post.createdAt),
            post.category,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </header>
      <Images
        imgSrc={post.coverImage}
        priority
        sizes="(min-width: 1410px) 1380px, 100vw"
        className="max-h-[680px] w-full bg-secondbg object-cover"
      />
      <div className="mx-auto max-w-[760px] pt-8 text-head lg:pt-12">
        {post.excerpt && (
          <p className="pb-6 text-[20px] leading-8">{post.excerpt}</p>
        )}
        {/* The API cleans this HTML when the post is saved */}
        <div
          className="rich_text"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </div>
    </article>
    {related.length > 0 && (
      <section className="mt-16 border-t border-footer pt-12 lg:mt-24">
        <div className="flex items-baseline justify-between pb-8">
          <h2 className="head_26_medium text-head">More from the journal</h2>
          <Link
            to="/journal"
            className="texts_14_medium text-head underline underline-offset-4 hover:text-red"
          >
            All posts
          </Link>
        </div>
        <div className="grid gap-x-7.5 gap-y-10 md:grid-cols-3">
          {related.map((item) => (
            <PostCard key={item._id} post={item} />
          ))}
        </div>
      </section>
    )}
  </Container>
);

export default SingleBlog;
