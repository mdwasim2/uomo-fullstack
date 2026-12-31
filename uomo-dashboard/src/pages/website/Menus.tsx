import { Fields, type FieldDef } from "../../components/Fields";
import { SaveBar } from "../../components/SaveBar";
import { Card, LoadError, PageHeader, PageSkeleton } from "../../components/ui";
import { errorMessage } from "../../lib/api";
import { useList } from "../../lib/hooks";
import { useSettings } from "../../lib/settings";
import type { Page, Settings } from "../../lib/types";

const link: FieldDef[] = [
  { name: "label", label: "Text", required: true, half: true },
  { name: "url", label: "Link", type: "url", half: true },
];
const newLink = { label: "", url: "" };

export default function Menus() {
  const { draft, setGroup, query, save, isDirty, reset, guard } = useSettings([
    "announcement",
    "header",
    "footer",
  ]);
  const pages = useList<Page>("/cms/admin/pages", {
    status: "published",
    limit: 100,
  });
  if (query.isError) return <LoadError message={errorMessage(query.error)} />;
  if (!draft) return <PageSkeleton />;
  return (
    <>
      <PageHeader
        title="Menus"
        description="The bar at the top, the main menu and the footer"
      />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <Card title="Main menu">
          <Fields
            values={draft.header}
            onChange={(values) =>
              setGroup("header", values as Settings["header"])
            }
            fields={[
              {
                name: "menu",
                label: "Links",
                type: "list",
                itemLabel: "link",
                max: 10,
                newItem: { ...newLink, showCategories: false, children: [] },
                fields: [
                  ...link,
                  {
                    name: "showCategories",
                    label: "Open a panel with your categories",
                    type: "switch",
                  },
                  {
                    name: "children",
                    label: "Links underneath",
                    type: "list",
                    itemLabel: "link",
                    max: 20,
                    newItem: newLink,
                    fields: link,
                  },
                ],
              },
              {
                name: "sticky",
                label: "Keep the menu visible while scrolling",
                type: "switch",
              },
              { name: "showSearch", label: "Show search", type: "switch" },
              { name: "showWishlist", label: "Show wishlist", type: "switch" },
            ]}
          />
        </Card>
        <div className="space-y-5">
          <Card title="Announcement bar">
            <Fields
              values={draft.announcement}
              onChange={(values) =>
                setGroup("announcement", values as Settings["announcement"])
              }
              fields={[
                {
                  name: "enabled",
                  label: "Show above the menu",
                  type: "switch",
                },
                { name: "text", label: "Text" },
                { name: "url", label: "Link", type: "url" },
              ]}
            />
          </Card>
          <Card title="Footer">
            <Fields
              values={draft.footer}
              onChange={(values) =>
                setGroup("footer", values as Settings["footer"])
              }
              fields={[
                {
                  name: "columns",
                  label: "Columns",
                  type: "list",
                  itemLabel: "column",
                  max: 4,
                  newItem: { title: "", links: [] },
                  fields: [
                    { name: "title", label: "Title", required: true },
                    {
                      name: "links",
                      label: "Links",
                      type: "list",
                      itemLabel: "link",
                      max: 12,
                      newItem: newLink,
                      fields: link,
                    },
                  ],
                },
                {
                  name: "showNewsletter",
                  label: "Newsletter sign-up",
                  type: "switch",
                },
                {
                  name: "newsletterText",
                  label: "Newsletter text",
                  when: (values) => Boolean(values.showNewsletter),
                },
                {
                  name: "showPaymentIcons",
                  label: "List the payment methods you accept",
                  type: "switch",
                },
                {
                  name: "copyright",
                  label: "Copyright line",
                  hint: "Empty shows the year and your store's name",
                },
              ]}
            />
          </Card>
          {Boolean(pages.data?.items.length) && (
            <Card
              title="Links to your pages"
              description="Copy one into a menu"
            >
              <ul className="space-y-1">
                {pages.data!.items.map((page) => (
                  <li key={page._id} className="flex justify-between gap-4">
                    <span>{page.title}</span>
                    <code className="font-sans text-ink-2 select-all">
                      /{page.slug}
                    </code>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
      <SaveBar
        guard={guard}
        isDirty={isDirty}
        isSaving={save.isPending}
        onSave={() => save.mutate()}
        onReset={reset}
      />
    </>
  );
}
