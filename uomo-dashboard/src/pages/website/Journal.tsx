import { Link } from "react-router";
import { Plus } from "lucide-react";
import { DataTable, SearchBox, Toolbar } from "../../components/DataTable";
import {
  ButtonLink,
  Card,
  Empty,
  PageHeader,
  Status,
  Tabs,
  Thumb,
} from "../../components/ui";
import { date } from "../../lib/format";
import { useList, useListState } from "../../lib/hooks";
import type { Journal } from "../../lib/types";

export default function JournalPosts() {
  const { values, set, page } = useListState();
  const query = useList<Journal>("/journals", {
    search: values.search,
    isActive: values.isActive,
    page,
  });
  const add = (
    <ButtonLink to="/website/journal/new" variant="primary" icon={Plus}>
      Write a post
    </ButtonLink>
  );
  return (
    <>
      <PageHeader title="Journal" actions={add} />
      <Card flush>
        <Tabs
          label="Post status"
          value={values.isActive || ""}
          onChange={(isActive) => set({ isActive })}
          items={[
            { value: "", label: "All" },
            { value: "true", label: "Published" },
            { value: "false", label: "Drafts" },
          ]}
        />
        <Toolbar>
          <SearchBox
            label="Search posts"
            value={values.search || ""}
            onChange={(search) => set({ search })}
          />
        </Toolbar>
        <DataTable
          label="Journal posts"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          rowLink={(row) => `/website/journal/${row._id}`}
          columns={[
            {
              key: "title",
              label: "Post",
              render: (row) => (
                <span className="flex items-center gap-3">
                  <Thumb src={row.coverImage} size={44} />
                  <Link
                    to={`/website/journal/${row._id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {row.title}
                  </Link>
                </span>
              ),
            },
            { key: "category", label: "Topic", render: (row) => row.category },
            {
              key: "date",
              label: "Date",
              render: (row) => date(row.publishedAt),
            },
            {
              key: "status",
              label: "Status",
              render: (row) => (
                <Status value={row.isActive ? "published" : "draft"}>
                  {row.isActive && new Date(row.publishedAt) > new Date()
                    ? "Scheduled"
                    : undefined}
                </Status>
              ),
            },
          ]}
          empty={
            <Empty title="No posts here" action={add}>
              Share styling ideas, news and stories.
            </Empty>
          }
        />
      </Card>
    </>
  );
}
