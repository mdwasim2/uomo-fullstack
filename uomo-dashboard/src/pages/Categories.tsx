import { useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import clsx from "clsx";
import { Dialog, useConfirm } from "../components/Dialog";
import { Fields, type FieldDef, type Values } from "../components/Fields";
import { Sortable } from "../components/Sortable";
import {
  Button,
  Card,
  Empty,
  LoadError,
  PageHeader,
  PageSkeleton,
  Status,
  Thumb,
} from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { plural } from "../lib/format";
import { useAction, useList } from "../lib/hooks";
import type { Category, Subcategory } from "../lib/types";

type Editing = {
  kind: "category" | "subcategory";
  id?: string;
  values: Values;
};

const SHARED: FieldDef[] = [
  { name: "title", label: "Name", required: true },
  { name: "subtitle", label: "Subtitle", required: false },
];
const FIELDS: Record<Editing["kind"], FieldDef[]> = {
  category: [
    ...SHARED,
    {
      name: "slug",
      label: "Address",
      required: false,
      hint: "The part after /category/. Made from the name if empty. The old address keeps working after a change.",
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      required: false,
      hint: "Shown at the top of the category's page",
    },
    { name: "image", label: "Image", type: "image" },
    {
      name: "imageAlt",
      label: "What the image shows",
      required: false,
      hint: "Read out to people who cannot see it",
    },
    {
      name: "seoTitle",
      label: "Search engine title",
      required: false,
    },
    {
      name: "seoDescription",
      label: "Search engine description",
      type: "textarea",
      required: false,
    },
    { name: "isActive", label: "Show in the store", type: "switch" },
  ],
  subcategory: [
    ...SHARED,
    { name: "image", label: "Image", type: "image" },
    { name: "isActive", label: "Show in the store", type: "switch" },
  ],
};

const parentId = (item: Subcategory) =>
  typeof item.category === "string" ? item.category : item.category?._id;

export default function Categories() {
  const categories = useList<Category>("/categories", { limit: 500 });
  const subcategories = useList<Subcategory>("/subcategories", {
    limit: 1000,
    sort: "title",
  });
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [order, setOrder] = useState<string[] | null>(null);
  const confirm = useConfirm();
  const refresh = ["/categories", "/subcategories", "/products"];

  const save = useAction(
    ({ kind, id, values }: Editing) => {
      const { seoTitle, seoDescription, ...rest } = values;
      const body =
        kind === "category"
          ? { ...rest, seo: { title: seoTitle, description: seoDescription } }
          : rest;
      const url = kind === "category" ? "/categories" : "/subcategories";
      return id ? api.put(`${url}/${id}`, body) : api.post(url, body);
    },
    { refresh, done: "Saved", onDone: () => setEditing(null) },
  );
  const remove = useAction(
    ({ kind, id }: Editing) =>
      api.delete(
        `/${kind === "category" ? "categories" : "subcategories"}/${id}`,
      ),
    { refresh, done: "Deleted", onDone: () => setEditing(null) },
  );
  const reorder = useAction(
    (ids: string[]) => api.put("/categories/order", { ids }),
    {
      refresh: ["/categories"],
      done: "Order saved",
    },
  );

  if (categories.isError) {
    return (
      <LoadError
        message={errorMessage(categories.error)}
        onRetry={() => categories.refetch()}
      />
    );
  }
  if (!categories.data) return <PageSkeleton />;

  const rank = new Map(order?.map((id, index) => [id, index]));
  const items = [...categories.data.items].sort(
    (a, b) => (rank.get(a._id) ?? 0) - (rank.get(b._id) ?? 0),
  );
  const addCategory = (
    <Button
      variant="primary"
      icon={Plus}
      onClick={() =>
        setEditing({ kind: "category", values: { isActive: true } })
      }
    >
      Add category
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Categories"
        description="Drag to change the order in the menu and on the homepage"
        actions={addCategory}
      />
      <Card flush>
        {items.length ? (
          <Sortable
            items={items}
            getId={(item) => item._id}
            onChange={(next) => {
              const ids = next.map((item) => item._id);
              setOrder(ids);
              reorder.mutate(ids);
            }}
          >
            {(item, handle) => {
              const children =
                subcategories.data?.items.filter(
                  (sub) => parentId(sub) === item._id,
                ) || [];
              const isOpen = open === item._id;
              return (
                <div className="border-b border-line">
                  <div className="flex items-center gap-3 px-3 py-2">
                    {handle}
                    <Thumb src={item.image} size={44} />
                    <button
                      type="button"
                      className="min-w-0 flex-1 text-left"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : item._id)}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        {item.title}
                        <ChevronDown
                          size={16}
                          aria-hidden
                          className={clsx(
                            "text-muted transition-transform",
                            isOpen && "rotate-180",
                          )}
                        />
                      </span>
                      <span className="text-sm text-muted">
                        {children.length
                          ? plural(
                              children.length,
                              "subcategory",
                              "subcategories",
                            )
                          : "No subcategories"}
                      </span>
                    </button>
                    {!item.isActive && <Status value="draft">Hidden</Status>}
                    <Button
                      small
                      onClick={() =>
                        setEditing({
                          kind: "category",
                          id: item._id,
                          values: {
                            title: item.title,
                            subtitle: item.subtitle || "",
                            slug: item.slug,
                            description: item.description || "",
                            image: item.image,
                            imageAlt: item.imageAlt || "",
                            isActive: item.isActive,
                            seoTitle: item.seo?.title || "",
                            seoDescription: item.seo?.description || "",
                          },
                        })
                      }
                    >
                      Edit
                    </Button>
                  </div>
                  {isOpen && (
                    <div className="bg-ground px-5 py-3 sm:pl-[116px]">
                      <ul>
                        {children.map((sub) => (
                          <li
                            key={sub._id}
                            className="flex h-10 items-center justify-between gap-3"
                          >
                            <span>
                              {sub.title}
                              {!sub.isActive && (
                                <span className="text-muted"> (hidden)</span>
                              )}
                            </span>
                            <Button
                              small
                              variant="quiet"
                              onClick={() =>
                                setEditing({
                                  kind: "subcategory",
                                  id: sub._id,
                                  values: {
                                    title: sub.title,
                                    image: sub.image || "",
                                    isActive: sub.isActive,
                                    category: item._id,
                                  },
                                })
                              }
                            >
                              Edit
                            </Button>
                          </li>
                        ))}
                      </ul>
                      <Button
                        small
                        icon={Plus}
                        className="mt-1"
                        onClick={() =>
                          setEditing({
                            kind: "subcategory",
                            values: { category: item._id, isActive: true },
                          })
                        }
                      >
                        Add subcategory
                      </Button>
                    </div>
                  )}
                </div>
              );
            }}
          </Sortable>
        ) : (
          <Empty title="No categories yet" action={addCategory}>
            Categories group products in the menu and the shop.
          </Empty>
        )}
      </Card>
      {editing && (
        <Dialog
          drawer
          title={`${editing.id ? "Edit" : "Add"} ${editing.kind}`}
          onClose={() => setEditing(null)}
          onSubmit={() => save.mutate(editing)}
          footer={
            <>
              {editing.id && (
                <Button
                  variant="danger"
                  className="mr-auto"
                  onClick={async () => {
                    if (
                      await confirm({
                        title: `Delete this ${editing.kind}?`,
                        confirm: "Delete",
                        danger: true,
                      })
                    ) {
                      remove.mutate(editing);
                    }
                  }}
                >
                  Delete
                </Button>
              )}
              <Button onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="primary" busy={save.isPending}>
                Save
              </Button>
            </>
          }
        >
          <Fields
            fields={FIELDS[editing.kind]}
            values={editing.values}
            onChange={(values) => setEditing({ ...editing, values })}
          />
        </Dialog>
      )}
    </>
  );
}
