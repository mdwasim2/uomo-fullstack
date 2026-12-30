"use client";

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import useAllJournals from "@/coustomHook/useAllJournals";

const PAGE_SIZE = 6;

const formatDate = (item) =>
  new Date(item.publishedAt || item.createdAt).toLocaleDateString("en-US", {
    dateStyle: "long",
  });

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
        className={`block overflow-hidden bg-[#f5f5f5] ${layout === "large" ? "aspect-[16/9]" : "aspect-[4/3]"}`}
      >
        <Images
          imgSrc={item.coverImage}
          imgAlt=""
          sizes={layout === "large" ? "930px" : "(min-width: 1024px) 33vw, 100vw"}
          className="h-full w-full object-cover"
        />
      </Link>
      <div className={isRow ? "self-center" : "pt-5"}>
        <p className="texts_14_regular text-second">
          {item.author ? `${item.author} · ` : ""}
          {formatDate(item)}
        </p>
        <h2
          className={`py-2 text-head ${layout === "large" ? "head_35_bold" : "head_26_medium"}`}
        >
          <Link to={`/journal/${item.slug}`}>{item.title}</Link>
        </h2>
        <p className="line-clamp-3 pb-3 texts_14_regular text-head">
          {item.excerpt || item.content}
        </p>
        <Link
          to={`/journal/${item.slug}`}
          className="border-b-2 border-head texts_14_medium text-head"
        >
          CONTINUE READING
        </Link>
      </div>
    </article>
  );
};

const BlogVariant = ({ layout }) => {
  const { data: journals = [], isLoading, isError } = useAllJournals();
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
          `${item.title} ${item.excerpt} ${item.content}`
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
      className={`cursor-pointer border-b-2 py-1 text-left texts_14_medium text-head ${category === item ? "border-head" : "border-transparent"}`}
    >
      {item || "All"}
    </button>
  ));

  return (
    <div className="mt-[72px] pb-20 lg:mt-[85px]">
      <div className="bg-[#f1ece6] py-14 text-center lg:py-20">
        <h1 className="head_35_bold text-head">The Journal</h1>
      </div>
      <Container className="pt-10">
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
            {isLoading && (
              <p className="text-center texts_16_regular text-second">
                Loading posts...
              </p>
            )}
            {!isLoading && posts.length === 0 && (
              <p className="py-10 text-center texts_16_regular text-second">
                {isError
                  ? "Posts could not be loaded. Please try again."
                  : "No posts to show."}
              </p>
            )}
            <div
              className={
                layout === "grid"
                  ? "grid gap-7.5 md:grid-cols-2 lg:grid-cols-3"
                  : "space-y-14"
              }
            >
              {posts.slice(0, limit).map((item) => (
                <Post key={item._id} item={item} layout={layout} />
              ))}
            </div>
            {limit < posts.length && (
              <div className="pt-10 text-center">
                <button
                  type="button"
                  onClick={() => setLimit((value) => value + PAGE_SIZE)}
                  className="cursor-pointer border-b-2 border-head texts_14_medium text-head"
                >
                  SHOW MORE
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
