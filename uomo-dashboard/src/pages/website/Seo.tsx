import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  DataTable,
  Filter,
  SearchBox,
  Toolbar,
} from "../../components/DataTable";
import { Dialog } from "../../components/Dialog";
import { ImageField } from "../../components/MediaPicker";
import { SaveBar } from "../../components/SaveBar";
import { SeoFields } from "../../components/SeoFields";
import {
  Button,
  Card,
  Empty,
  Input,
  LoadError,
  PageHeader,
  PageSkeleton,
  Status,
  Switch,
  Tabs,
  Textarea,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { STORE_URL } from "../../lib/format";
import { useAction, useListState } from "../../lib/hooks";
import { useSettings } from "../../lib/settings";
import type { List, Settings as All } from "../../lib/types";

type Entry = {
  type: string;
  id: string;
  name: string;
  path: string;
  title: string;
  description: string;
  /** What is shown while there is no description */
  fallback: string;
  issues: string[];
};
type Answer = List<Entry> & { counts: { all: number; issues: number } };

const TYPES: Record<string, string> = {
  builtin: "Store page",
  page: "Page",
  category: "Category",
  product: "Product",
  journal: "Journal post",
};

const SearchResult = ({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}) => (
  <div className="mb-5 rounded-control border border-line p-4">
    <p className="truncate text-sm text-ink-2">
      {STORE_URL.replace(/^https?:\/\//, "")}
      {path}
    </p>
    <p className="truncate text-lg">{title}</p>
    <p className="line-clamp-2 text-ink-2">{description}</p>
  </div>
);

export default function Seo() {
  const { values, set } = useListState();
  const isSite = values.tab === "site";
  return (
    <>
      <PageHeader
        title="Search engines"
        description="How your pages look in search results and when someone shares them"
      />
      <div className="mb-5">
        <Tabs
          label="Search engine settings"
          value={values.tab || ""}
          onChange={(tab) => set({ tab })}
          items={[
            { value: "", label: "Pages" },
            { value: "site", label: "Whole site" },
          ]}
        />
      </div>
      {isSite ? <SiteSeo /> : <PageList />}
    </>
  );
}

function PageList() {
  const { values, set, page } = useListState();
  const params = {
    page,
    search: values.search,
    type: values.type,
    issues: values.issues,
  };
  const query = useQuery({
    queryKey: ["/cms/admin/seo", params],
    queryFn: async () => {
      const answer = await api.get<Answer>("/cms/admin/seo", params);
      return {
        ...answer,
        items: answer.items.map((item) => ({
          ...item,
          _id: `${item.type}/${item.id}`,
        })),
      };
    },
    placeholderData: (previous) => previous,
  });
  const [editing, setEditing] = useState<Entry | null>(null);
  const counts = query.data?.counts;

  return (
    <Card flush>
      <Tabs
        label="Which pages"
        value={values.issues || ""}
        onChange={(issues) => set({ issues })}
        items={[
          { value: "", label: "All", count: counts?.all },
          { value: "true", label: "To improve", count: counts?.issues },
        ]}
      />
      <Toolbar>
        <SearchBox
          label="Search pages"
          value={values.search || ""}
          onChange={(search) => set({ search })}
        />
        <Filter
          label="Every kind"
          options={Object.entries(TYPES).map(([value, label]) => ({
            value,
            label,
          }))}
          value={values.type || ""}
          onChange={(type) => set({ type })}
        />
      </Toolbar>
      <DataTable
        label="Pages"
        query={query}
        page={page}
        onPage={(next) => set({ page: String(next) })}
        onRowClick={setEditing}
        columns={[
          {
            key: "name",
            label: "Page",
            className: "max-w-80",
            render: (row) => (
              <>
                <button
                  type="button"
                  className="block max-w-full truncate text-left font-medium underline-offset-4 hover:underline"
                  onClick={() => setEditing(row)}
                >
                  {row.title || row.name}
                </button>
                <span className="block truncate text-sm text-muted">
                  {row.path}
                </span>
              </>
            ),
          },
          { key: "type", label: "Kind", render: (row) => TYPES[row.type] },
          {
            key: "issues",
            label: "To improve",
            render: (row) =>
              row.issues.length ? (
                <span className="flex flex-wrap gap-1">
                  {row.issues.map((issue) => (
                    <Status key={issue} value="pending">
                      {issue}
                    </Status>
                  ))}
                </span>
              ) : (
                <Status value="active">Good</Status>
              ),
          },
        ]}
        empty={<Empty title="No pages match" />}
      />
      {editing && (
        <SeoDrawer
          key={editing.id}
          entry={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </Card>
  );
}

function SeoDrawer({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const [form, setForm] = useState({
    title: entry.title,
    description: entry.description,
  });
  const save = useAction(
    () => api.put(`/cms/admin/seo/${entry.type}/${entry.id}`, form),
    {
      // The same texts are on the record's own screen
      refresh: ["/"],
      done: "Saved. Your store updates within a minute.",
      onDone: onClose,
    },
  );
  return (
    <Dialog
      drawer
      title={entry.name}
      onClose={onClose}
      onSubmit={() => save.mutate()}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" busy={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <SearchResult
        path={entry.path}
        title={form.title || entry.name}
        description={
          form.description || entry.fallback || "No description to show"
        }
      />
      <SeoFields
        value={form}
        onChange={setForm}
        titlePlaceholder={entry.name}
        descriptionPlaceholder={entry.fallback}
      />
    </Dialog>
  );
}

function SiteSeo() {
  const { draft, setGroup, query, save, isDirty, reset, guard } = useSettings([
    "seo",
  ]);
  if (query.isError) return <LoadError message={errorMessage(query.error)} />;
  if (!draft) return <PageSkeleton />;
  return (
    <div className="max-w-3xl">
      <div className="space-y-5">
        <SiteFields
          value={draft.seo}
          onChange={(changes) => setGroup("seo", changes)}
        />
      </div>
      <SaveBar
        guard={guard}
        isDirty={isDirty}
        isSaving={save.isPending}
        onSave={() => save.mutate()}
        onReset={reset}
      />
    </div>
  );
}

function SiteFields({
  value,
  onChange,
}: {
  value: All["seo"];
  onChange: (changes: Partial<All["seo"]>) => void;
}) {
  return (
    <>
      <Card title="Homepage in search results">
        <SearchResult
          path=""
          title={value.title}
          description={value.description}
        />
        <div className="space-y-4">
          <Input
            label="Title"
            maxLength={70}
            hint={`${value.title.length} of about 60 characters`}
            value={value.title}
            onChange={(event) => onChange({ title: event.target.value })}
          />
          <Textarea
            label="Description"
            maxLength={200}
            hint={`${value.description.length} of about 155 characters`}
            value={value.description}
            onChange={(event) => onChange({ description: event.target.value })}
          />
          <ImageField
            label="Sharing image"
            hint="Shown when someone shares your store, 1200 by 630 pixels"
            value={value.shareImage}
            onChange={(shareImage) => onChange({ shareImage })}
          />
        </div>
      </Card>
      <Card title="Search engines and sharing">
        <div className="space-y-4">
          <Switch
            label="Let search engines list your store"
            checked={value.allowIndexing}
            onChange={(allowIndexing) => onChange({ allowIndexing })}
          />
          <Input
            label="Google verification code"
            hint="The content value of the tag from Search Console"
            value={value.googleVerification}
            onChange={(event) =>
              onChange({ googleVerification: event.target.value })
            }
          />
          <Input
            label="Bing verification code"
            hint="The content value of the tag from Bing Webmaster Tools"
            value={value.bingVerification}
            onChange={(event) =>
              onChange({ bingVerification: event.target.value })
            }
          />
          <Input
            label="X account"
            placeholder="@yourstore"
            hint="Named when someone shares your store on X"
            maxLength={16}
            value={value.xHandle}
            onChange={(event) => onChange({ xHandle: event.target.value })}
          />
        </div>
      </Card>
    </>
  );
}
