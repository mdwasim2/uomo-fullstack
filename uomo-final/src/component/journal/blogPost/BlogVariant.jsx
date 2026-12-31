"use client";

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import EmptyState from "@/component/common/EmptyState";
import { formatDate } from "@/lib/date";
import { toDescription } from "@/lib/seo";
import PostCard from "./PostCard";

const PAGE_SIZE = 6;

const Post = ({ item, layout }) => {
  const isRow = layout === "sidebar";
  return (
    <article
      className={
        isRow
          ? "grid gap-6 border-b border-footer pb-8 sm:grid-cols-[260px_1fr]"
          : layout === "large"
            ? "mx-auto max-w-[930px] text-center"
            : ""
      }
    >
      <Link
        to={`/journal/${item.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className={`block overflow-hidden bg-secondbg ${layout === "large" ? "aspect-[16/9]" : "aspect-[4/3]"}`}
      >
        <Images
          imgSrc={item.coverImage}
          imgAlt=""
          sizes={
            layout === "large" ? "930px" : "(min-width: 1024px) 33vw, 100vw"
          }
          className="h-full w-full object-cover"
        />
      </Link>
      <div className={isRow ? "self-center" : "pt-5"}>
        <p className="texts_14_regular text-second">
          {item.author ? `${item.author} · ` : ""}
          {formatDate(item.publishedAt || item.createdAt)}
        </p>
        <h2
          className={`py-2 text-head ${layout === "large" ? "head_35_bold" : "head_26_medium"}`}
        >
          <Link to={`/journal/${item.slug}`}>{item.title}</Link>
        </h2>
        <p className="line-clamp-3 pb-3 texts_14_regular text-head">
          {item.excerpt || toDescription(item.content, 240)}
        </p>
        <Link
          to={`/journal/${item.slug}`}
          className="border-b-2 border-head uppercase texts_14_medium text-head"
        >
          Continue reading
        </Link>
      </div>
    </article>
  );
};

const BlogVariant = ({
  layout = "default",
  journals,
  title = "Journal",
  header,
}) => {
  const isGrid = layout === "grid" || layout === "default";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const categories = useMemo(
    () => [...new Set(journals.map((item) => item.category).filter(Boolean))],
    [journals],
  );

  const posts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return journals.filter(
      (item) =>
        (!category || item.category === category) &&
        (!term ||
          `${item.title} ${item.excerpt} ${toDescription(item.content, 5000)}`
            .toLowerCase()
            .includes(term)),
    );
  }, [journals, search, category]);

  const categoryButtons = ["", ...categories].map((item) => (
    <button
      key={item || "all"}
      type="button"
      aria-pressed={category === item}
      onClick={() => setCategory(item)}
      className={`border-b-2 py-1 text-left texts_14_medium text-head ${category === item ? "border-head" : "border-transparent"}`}
    >
      {item || "All"}
    </button>
  ));

  return (
    <div className="pb-16 lg:pb-24">
      {!header && (
        <div className="bg-[#f1ece6] py-10 text-center lg:py-16">
          <h1 className="head_35_bold text-head">{title}</h1>
        </div>
      )}
      <Container className="pt-10">
        {header}
        {layout !== "sidebar" && (
          <div className="flex flex-wrap justify-center gap-7 pb-10">
            {categoryButtons}
          </div>
        )}
        <div
          className={
            layout === "sidebar" ? "grid gap-12 lg:grid-cols-[1fr_280px]" : ""
          }
        >
          <div>
            {posts.length === 0 && (
              <EmptyState
                title={journals.length ? "No posts match" : "No posts yet"}
                text={
                  journals.length
                    ? "Try another word or category."
                    : "New stories will appear here."
                }
              />
            )}
            <div
              className={
                isGrid
                  ? `grid gap-x-7.5 gap-y-12 md:grid-cols-2 ${layout === "grid" ? "lg:grid-cols-3" : ""}`
                  : "space-y-14"
              }
            >
              {posts
                .slice(0, limit)
                .map((item, index) =>
                  isGrid ? (
                    <PostCard
                      key={item._id}
                      post={item}
                      priority={index < 2}
                      headingLevel="h2"
                    />
                  ) : (
                    <Post key={item._id} item={item} layout={layout} />
                  ),
                )}
            </div>
            {limit < posts.length && (
              <div className="pt-10 text-center">
                <button
                  type="button"
                  onClick={() => setLimit((value) => value + PAGE_SIZE)}
                  className="btn btn-outline"
                >
                  Show more
                </button>
              </div>
            )}
          </div>
          {layout === "sidebar" && (
            <aside className="space-y-9">
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search posts"
                placeholder="Search posts"
                className="w-full border-2 border-footer px-4 py-3 texts_14_regular text-head outline-none focus:border-head"
              />
              <div>
                <h2 className="pb-3 texts_16_medium text-head">Categories</h2>
                <div className="flex flex-col items-start gap-1">
                  {categoryButtons}
                </div>
              </div>
              <div>
                <h2 className="pb-3 texts_16_medium text-head">Latest posts</h2>
                <ul className="space-y-3">
                  {journals.slice(0, 4).map((item) => (
                    <li key={item._id}>
                      <Link
                        to={`/journal/${item.slug}`}
                        className="texts_14_regular text-head hover:underline"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </Container>
    </div>
  );
};

export default BlogVariant;
