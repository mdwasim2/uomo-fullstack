"use client";

import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { FiChevronLeft } from "react-icons/fi";
import Container from "./Container";
import Images from "./Images";
import useJournalBySlug from "@/coustomHook/useJournalBySlug";
import useAllJournals from "@/coustomHook/useAllJournals";
import NotFoundPage from "@/component/common/NotFoundPage";

const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
  });
};

const SingleBlog = () => {
  const { slug } = useParams();
  const { data: journal, isLoading, isError } = useJournalBySlug(slug);
  const { data: journals = [] } = useAllJournals();

  const relatedItems = useMemo(() => {
    if (!journal?._id) {
      return [];
    }

    return journals.filter((item) => item._id !== journal._id).slice(0, 2);
  }, [journal?._id, journals]);

  const contentParts = useMemo(() => {
    if (!journal?.content) {
      return [];
    }

    return journal.content
      .split(/\n{2,}/)
      .map((item) => item.trim())
      .filter(Boolean);
  }, [journal?.content]);

  if (isLoading) {
    return (
      <div className="mt-[85px] py-[60px] lg:pt-[85px] lg:pb-[110px]">
        <Container>
          <div className="animate-pulse space-y-6 lg:pl-60">
            <div className="h-10 w-2/3 rounded bg-gray-200" />
            <div className="flex gap-5">
              <div className="h-4 w-20 rounded bg-gray-200" />
              <div className="h-4 w-28 rounded bg-gray-200" />
              <div className="h-4 w-20 rounded bg-gray-200" />
            </div>
            <div className="h-[320px] w-full rounded-sm bg-gray-200 lg:ml-[-15rem] lg:w-[calc(100%+15rem)]" />
            <div className="h-4 w-full rounded bg-gray-200" />
            <div className="h-4 w-[92%] rounded bg-gray-200" />
            <div className="h-4 w-[84%] rounded bg-gray-200" />
          </div>
        </Container>
      </div>
    );
  }

  if (isError || !journal) {
    return <NotFoundPage />;
  }

  return (
    <div className="mt-[85px] py-[60px] lg:pt-[85px] lg:pb-[110px]">
      <Container>
        <div className="lg:pl-60">
          <h2 className="head_35_bold text-head">{journal.title}</h2>
          <div className="mb-8 flex flex-wrap gap-5 lg:mb-10.75">
            <p className="texts_14_regular text-second">
              BY {(journal.author || "Admin").toUpperCase()}
            </p>
            <p className="texts_14_regular text-second">
              {formatDate(journal.publishedAt || journal.createdAt)}
            </p>
            <p className="texts_14_regular text-second">
              {(journal.category || "General").toUpperCase()}
            </p>
          </div>
        </div>

        <div className="mb-6 w-full overflow-hidden rounded-sm bg-[#f5f5f5] lg:mb-12.5">
          <Images
            className="h-full max-h-[620px] w-full object-cover"
            imgSrc={journal.coverImage}
            imgAlt={journal.title}
          />
        </div>

        <div className="lg:pl-60">
          {journal.excerpt ? (
            <p className="max-w-232.5 pb-10 texts_14_regular text-head lg:pb-12">
              {journal.excerpt}
            </p>
          ) : null}

          <div className="space-y-6">
            {contentParts.map((part, index) => (
              <p
                key={`${journal._id}-content-${index}`}
                className="max-w-232.5 texts_14_regular text-head"
              >
                {part}
              </p>
            ))}
          </div>

          <div className="mt-12.5 max-w-232.5">
            <div className="mb-12.5 flex items-center gap-2 border-y border-[#E4E4E4] py-8">
              <FiChevronLeft />
              <Link
                to="/journal"
                className="texts_14_medium text-second hover:text-head"
              >
                Back to Journal
              </Link>
            </div>

            {relatedItems.length > 0 ? (
              <div>
                <h2 className="mb-6.5 texts_18_medium text-head">
                  Related Posts
                </h2>
                <div className="grid gap-6">
                  {relatedItems.map((item) => (
                    <Link key={item._id} to={`/journal/${item.slug}`}>
                      <div className="border-b border-[#E4E4E4] pb-6">
                        <p className="texts_14_regular text-second">
                          {(item.category || "General").toUpperCase()}
                        </p>
                        <p className="mt-1 texts_18_medium text-head">
                          {item.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default SingleBlog;
