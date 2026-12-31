import { Link, useNavigate } from "react-router";
import { Plus } from "lucide-react";
import { DataTable, SearchBox, Toolbar } from "../../components/DataTable";
import {
  Button,
  ButtonLink,
  Card,
  Empty,
  PageHeader,
  Status,
  Tabs,
} from "../../components/ui";
import { api } from "../../lib/api";
import { ago, date } from "../../lib/format";
import { useAction, useList, useListState } from "../../lib/hooks";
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
        description="Everything on your website besides the homepage and products"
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
              render: (row) => (
                <span className="flex gap-2">
                  <Status value={row.status} />
                  {row.hasDraft && (
                    <Status value="pending">Unpublished changes</Status>
                  )}
                </span>
              ),
            },
          ]}
          empty={
            <Empty title="No pages here">
              Add a page or start from an outline.
            </Empty>
          }
        />
      </Card>
      <BuiltInPages />
    </>
  );
}

type BuiltIn = {
  _id?: string;
  slug: string;
  title: string;
  status?: Page["status"];
  hasDraft: boolean;
  seoOnly?: boolean;
  updatedAt?: string;
};

/** Pages the store draws itself, such as Contact. Their texts can change. */
function BuiltInPages() {
  const navigate = useNavigate();
  const { data } = useList<BuiltIn>("/cms/admin/pages/builtin");
  const open = useAction(
    (slug: string) => api.post<Page>(`/cms/admin/pages/builtin/${slug}`),
    {
      refresh: ["/cms/admin/pages"],
      onDone: (page) => navigate(`/website/pages/${page._id}`),
    },
  );
  const pages = data?.items.filter((item) => !item.seoOnly);
  if (!pages) return null;
  return (
    <Card
      flush
      className="mt-5"
      title="Pages your store fills in"
      description="Change their title, introduction and banner, or add sections below"
    >
      <ul>
        {pages.map((item) => (
          <li
            key={item.slug}
            className="flex items-center gap-4 border-t border-line px-5 py-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.title}</p>
              <p className="truncate text-sm text-muted">
                /{item.slug}
                {item.status === "published" &&
                  `, changed ${ago(item.updatedAt).toLowerCase()}`}
              </p>
            </div>
            {(item.hasDraft || item.status === "draft") && (
              <Status value="pending">Unpublished changes</Status>
            )}
            <Button
              small
              busy={open.isPending && open.variables === item.slug}
              onClick={() => open.mutate(item.slug)}
              aria-label={`Edit ${item.title}`}
            >
              Edit
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
