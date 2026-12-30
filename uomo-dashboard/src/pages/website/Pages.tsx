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
} from "../../components/ui";
import { date } from "../../lib/format";
import { useList, useListState } from "../../lib/hooks";
import type { Page } from "../../lib/types";
import { TEMPLATES } from "./templates";

export default function Pages() {
  const { values, set, page } = useListState();
  const query = useList<Page>("/cms/admin/pages", {
    status: values.status,
    search: values.search,
    page,
  });
  const all = useList<Page>("/cms/admin/pages", { limit: 200 });
  const slugs = new Set(all.data?.items.map((item) => item.slug));
  const missing = all.data
    ? TEMPLATES.filter((item) => !slugs.has(item.slug))
    : [];
  return (
    <>
      <PageHeader
        title="Pages"
        description="Policies, stories and anything else that is mostly text"
        actions={
          <ButtonLink to="/website/pages/new" variant="primary" icon={Plus}>
            Add page
          </ButtonLink>
        }
      />
      {missing.length > 0 && (
        <Card
          className="mb-5"
          title="Pages your store still needs"
          description="Each opens with an outline. You fill in how your business works."
        >
          <div className="flex flex-wrap gap-2">
            {missing.map((item) => (
              <ButtonLink
                key={item.slug}
                small
                to={`/website/pages/new?template=${item.slug}`}
              >
                {item.title}
              </ButtonLink>
            ))}
          </div>
        </Card>
      )}
      <Card flush>
        <Tabs
          label="Page status"
          value={values.status || ""}
          onChange={(status) => set({ status })}
          items={[
            { value: "", label: "All" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Drafts" },
          ]}
        />
        <Toolbar>
          <SearchBox
            label="Search pages"
            value={values.search || ""}
            onChange={(search) => set({ search })}
          />
        </Toolbar>
        <DataTable
          label="Pages"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          rowLink={(row) => `/website/pages/${row._id}`}
          columns={[
            {
              key: "title",
              label: "Page",
              render: (row) => (
                <Link
                  to={`/website/pages/${row._id}`}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {row.title}
                </Link>
              ),
            },
            {
              key: "slug",
              label: "Address",
              render: (row) => <span className="text-ink-2">/{row.slug}</span>,
            },
            {
              key: "date",
              label: "Changed",
              render: (row) => date(row.updatedAt),
            },
            {
              key: "status",
              label: "Status",
              render: (row) => <Status value={row.status} />,
            },
          ]}
          empty={
            <Empty title="No pages here">
              Add a page or start from an outline.
            </Empty>
          }
        />
      </Card>
    </>
  );
}
