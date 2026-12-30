"use client";

import Blog from "@/component/common/Blog";
import Container from "@/component/common/Container";
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useAllJournals from "@/coustomHook/useAllJournals";
import { Progress } from "@/components/ui/progress";
import Button from "../../common/Button";

const BlogList = () => {
  const { data: journals = [], isLoading, isError } = useAllJournals();
  const [visibleItems, setVisibleItems] = useState(6);
  const [activeCategory, setActiveCategory] = useState("ALL");

  const categoryOptions = useMemo(() => {
    const categories = journals
      .map((item) => item?.category?.trim())
      .filter(Boolean);

    return ["ALL", ...new Set(categories.map((item) => item.toUpperCase()))];
  }, [journals]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "ALL") {
      return journals;
    }

    return journals.filter(
      (item) => item?.category?.toUpperCase() === activeCategory,
    );
  }, [activeCategory, journals]);

  const visibleJournalItems = filteredItems.slice(0, visibleItems);
  const totalItems = filteredItems.length;
  const percentage = (visibleItems / totalItems) * 100;

  const handleLoadMore = () => {
    if (visibleItems < totalItems) {
      setVisibleItems((prev) => Math.min(prev + 6, totalItems));
    }
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setVisibleItems(6);
  };

  if (isLoading) {
    return (
      <section className="py-[50px] lg:pt-[90px] mt-[85px] lg:pb-[98px]">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[50px] lg:gap-7.5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse space-y-5">
                <div className="h-[260px] w-full bg-gray-200 rounded-sm" />
                <div className="h-4 w-32 bg-gray-200 rounded" />
                <div className="h-8 w-3/4 bg-gray-200 rounded" />
                <div className="h-4 w-full bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        </Container>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="py-[50px] lg:pt-[90px] mt-[85px] lg:pb-[98px]">
        <Container>
          <div className="rounded-sm border border-dashed border-footer px-5 py-10 text-center texts_16_regular text-second">
            Unable to load journal posts right now.
          </div>
        </Container>
      </section>
    );
  }

  if (journals.length === 0) {
    return (
      <section className="py-[50px] lg:pt-[90px] mt-[85px] lg:pb-[98px]">
        <Container>
          <div className="rounded-sm border border-dashed border-footer px-5 py-10 text-center texts_16_regular text-second">
            No journal posts are available yet.
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className=" py-[50px]  lg:pt-[90px] mt-[85px] lg:pb-[98px]">
      <Container>
        <h2 className="head_35_bold text-center md:text-start text-head pb-2.75 ">
          The Journal
        </h2>
        <div className="flex flex-wrap justify-center md:justify-start gap-5 md:gap-10 pb-9 md:pb-12.5">
          {categoryOptions.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className="texts_16_medium text-head hover:text-head duration-500 relative after:content-[''] after:absolute after:bottom-0 after:left-0  after:w-0 after:h-0.5 after:bg-head after:transition-all after:duration-400 hover:after:w-[60%]"
            >
              {category}
            </button>
          ))}
        </div>
        <div className="grid  grid-cols-1 lg:grid-cols-2 gap-[50px] lg:gap-7.5 pb-12.5">
          {visibleJournalItems.map((item) => (
            <div key={item._id}>
              <Link to={`/journal/${item.slug}`}>
                <Blog
                  imgSrc={item.coverImage}
                  imgAlt={item.title}
                  author={`BY ${(item.author || "Admin").toUpperCase()}`}
                  date={new Date(
                    item.publishedAt || item.createdAt,
                  ).toLocaleDateString("en-US", {
                    month: "long",
                    day: "2-digit",
                    year: "numeric",
                  })}
                  blogname={item.title}
                  blogdescription={item.excerpt || item.content.slice(0, 160)}
                />
              </Link>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center  w-full max-w-75 mx-auto uppercase">
          <p className="texts_14_medium text-black">
            Showing {Math.min(visibleItems, totalItems)} of {totalItems} Items
          </p>

          <Progress
            value={Number.isFinite(percentage) ? percentage : 0}
            className="h-full w-full bg-[#E4E4E4] [&>div]:bg-black transition-all duration-500 items-center rounded-[10px]"
          />

          {visibleItems < totalItems && (
            <Link>
              {" "}
              <Button
                onClick={handleLoadMore}
                className={
                  "texts_14_medium text-black hover:after:w-15 pt-4.25"
                }
                btnText={"SHOW MORE"}
              />
            </Link>
          )}
        </div>
      </Container>
    </section>
  );
};

export default BlogList;
