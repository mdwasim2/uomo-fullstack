import { useRef, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, Plus, Upload } from "lucide-react";
import { DataTable, Filter, SearchBox, Toolbar } from "../components/DataTable";
import { Dialog, useConfirm } from "../components/Dialog";
import {
  Button,
  ButtonLink,
  Card,
  Empty,
  PageHeader,
  Select,
  Status,
  Tabs,
  Tag,
  Thumb,
} from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { money, plural } from "../lib/format";
import { useAction, useList, useListState } from "../lib/hooks";
import type { Category, List, Product } from "../lib/types";

export const useCategories = () =>
  useQuery({
    queryKey: ["/categories", "options"],
    queryFn: async () => {
      const { items } = await api.get<List<Category>>("/categories", {
        limit: 1000,
      });
      return items;
    },
    staleTime: 60_000,
  });

export const productState = (product: Product) =>
  product.isActive === false
    ? "pending"
    : product.status === "draft"
      ? "draft"
      : "published";

export const totalStock = (product: Product) =>
  product.variants?.length
    ? product.variants.reduce((sum, item) => sum + (item.stock || 0), 0)
    : product.stock;

const Price = ({ product }: { product: Product }) => (
  <>
    {money(product.price)}
    {(product.compareAtPrice || 0) > product.price && (
      <s className="ml-2 text-sm text-muted">{money(product.compareAtPrice)}</s>
    )}
  </>
);

export default function Products() {
  const { can, isMerchant } = useAuth();
  const { values, set, page } = useListState();
  const [selected, setSelected] = useState<string[]>([]);
  const [dialog, setDialog] = useState<"import" | "category" | null>(null);
  const confirm = useConfirm();
  const categories = useCategories();
  const filters = {
    status: values.status,
    category: values.category,
    featured: values.featured,
    search: values.search,
  };
  const query = useList<Product>("/products/admin", {
    ...filters,
    sort: values.sort,
    page,
  });
  const counts = query.data?.counts;
  const change = (next: Record<string, string>) => {
    setSelected([]);
    set(next);
  };
  const bulk = useAction(
    (body: { action: string; category?: string }) =>
      api.put("/products/admin/bulk", { ids: selected, ...body }),
    {
      refresh: ["/products", "/analytics", "/inventory"],
      done: (_result, { action }) =>
        `${plural(selected.length, "product")} ${action === "delete" ? "deleted" : "updated"}`,
      onDone: () => {
        setSelected([]);
        setDialog(null);
      },
    },
  );
  const download = useAction(() =>
    api.download("/products/admin/export", "products.csv", filters),
  );
  const action = (name: string, text: string) => (
    <Button onClick={() => bulk.mutate({ action: name })}>{text}</Button>
  );

  return (
    <>
      <PageHeader
        title="Products"
        actions={
          <>
            {can("products.manage") && (
              <Button icon={Upload} onClick={() => setDialog("import")}>
                Import
              </Button>
            )}
            <Button
              icon={Download}
              busy={download.isPending}
              onClick={() => download.mutate()}
            >
              Export
            </Button>
            <ButtonLink to="/products/new" variant="primary" icon={Plus}>
              Add product
            </ButtonLink>
          </>
        }
      />
      <Card flush>
        <Tabs
          label="Product status"
          value={values.status || ""}
          onChange={(status) => change({ status })}
          items={[
            { value: "", label: "All", count: counts?.all },
            {
              value: "published",
              label: "Published",
              count: counts?.published,
            },
            { value: "draft", label: "Drafts", count: counts?.draft },
            {
              value: "pending",
              label: "Waiting for approval",
              count: counts?.pending,
            },
          ]}
        />
        {selected.length > 0 ? (
          <Toolbar>
            <span className="mr-2">{selected.length} selected</span>
            {action("publish", "Publish")}
            {action("draft", "Move to drafts")}
            {!isMerchant && (
              <>
                {values.status === "pending" && action("approve", "Approve")}
                {action("feature", "Feature")}
                {action("unfeature", "Stop featuring")}
                <Button onClick={() => setDialog("category")}>
                  Change category
                </Button>
              </>
            )}
            <Button
              variant="danger"
              onClick={async () => {
                if (
                  await confirm({
                    title: `Delete ${plural(selected.length, "product")}?`,
                    body: "Past orders keep their details. This cannot be undone.",
                    confirm: "Delete",
                    danger: true,
                  })
                ) {
                  bulk.mutate({ action: "delete" });
                }
              }}
            >
              Delete
            </Button>
            <Button variant="quiet" onClick={() => setSelected([])}>
              Clear
            </Button>
          </Toolbar>
        ) : (
          <Toolbar>
            <SearchBox
              label="Search name, SKU, barcode or brand"
              value={values.search || ""}
              onChange={(search) => change({ search })}
            />
            <Filter
              label="All categories"
              value={values.category || ""}
              onChange={(category) => change({ category })}
              options={(categories.data || []).map(({ title }) => ({
                value: title,
                label: title,
              }))}
            />
            <Filter
              label="Featured or not"
              value={values.featured || ""}
              onChange={(featured) => change({ featured })}
              options={[{ value: "true", label: "Featured only" }]}
            />
          </Toolbar>
        )}
        <DataTable
          label="Products"
          query={query}
          rowLink={(row) => `/products/${row._id}`}
          selected={selected}
          onSelect={setSelected}
          page={page}
          onPage={(next) => change({ page: String(next) })}
          sort={values.sort || "-createdAt"}
          onSort={(sort) => change({ sort })}
          columns={[
            {
              key: "name",
              label: "Product",
              sort: "name",
              render: (row) => (
                <span className="flex items-center gap-3">
                  <Thumb src={row.images?.[0]} size={44} />
                  <span className="min-w-0">
                    <Link
                      to={`/products/${row._id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {row.name}
                    </Link>
                    <span className="block text-sm text-muted">
                      {[
                        row.category,
                        row.isFeatured && "Featured",
                        !isMerchant && row.merchant?.businessName,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </span>
                </span>
              ),
            },
            {
              key: "sku",
              label: "SKU",
              desktopOnly: true,
              render: (row) =>
                row.sku ? (
                  <Tag>{row.sku}</Tag>
                ) : (
                  <span className="text-muted">–</span>
                ),
            },
            {
              key: "status",
              label: "Status",
              render: (row) => {
                const state = productState(row);
                return (
                  <Status value={state}>
                    {state === "pending" ? "Waiting for approval" : undefined}
                  </Status>
                );
              },
            },
            {
              key: "stock",
              label: "Stock",
              render: (row) => {
                if (row.trackInventory === false) return "Not tracked";
                const stock = totalStock(row);
                return stock > 0 ? (
                  <span className="whitespace-nowrap">
                    {stock}
                    {row.variants?.length > 0 && (
                      <span className="text-muted">
                        {" "}
                        in {plural(row.variants.length, "option")}
                      </span>
                    )}
                  </span>
                ) : (
                  <Status value="out">Out of stock</Status>
                );
              },
            },
            {
              key: "price",
              label: "Price",
              sort: "price",
              align: "right",
              className: "whitespace-nowrap",
              render: (row) => <Price product={row} />,
            },
          ]}
          empty={
            Object.values(filters).some(Boolean) ? (
              <Empty
                title="No products match"
                action={
                  <Button
                    onClick={() =>
                      change({
                        status: "",
                        category: "",
                        featured: "",
                        search: "",
                      })
                    }
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <Empty
                title="No products yet"
                action={
                  <ButtonLink to="/products/new" variant="primary">
                    Add product
                  </ButtonLink>
                }
              >
                Add your first product, or import a CSV file.
              </Empty>
            )
          }
        />
      </Card>
      {dialog === "import" && <ImportDialog onClose={() => setDialog(null)} />}
      {dialog === "category" && (
        <CategoryDialog
          options={(categories.data || []).map((item) => item.title)}
          busy={bulk.isPending}
          onClose={() => setDialog(null)}
          onSave={(category) => bulk.mutate({ action: "category", category })}
        />
      )}
    </>
  );
}

function CategoryDialog({
  options,
  busy,
  onClose,
  onSave,
}: {
  options: string[];
  busy: boolean;
  onClose: () => void;
  onSave: (category: string) => void;
}) {
  const [value, setValue] = useState(options[0] || "");
  return (
    <Dialog
      title="Change category"
      onClose={onClose}
      onSubmit={() => onSave(value)}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" busy={busy} disabled={!value}>
            Move products
          </Button>
        </>
      }
    >
      <Select
        label="Category"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        options={options.map((title) => ({ value: title, label: title }))}
      />
    </Dialog>
  );
}

type ImportResult = {
  created: number;
  updated: number;
  errors: { line: number; message: string }[];
};

function ImportDialog({ onClose }: { onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const send = (dryRun: boolean) => {
    const form = new FormData();
    form.append("file", file!);
    form.append("dryRun", String(dryRun));
    return api.post<ImportResult>("/products/admin/import", form);
  };
  const check = useAction(() => send(true));
  const run = useAction(() => send(false), {
    refresh: ["/products", "/inventory"],
    done: (result) =>
      `${plural(result.created, "product")} added, ${result.updated} updated`,
    onDone: onClose,
  });
  const result = check.data;
  return (
    <Dialog
      title="Import products"
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          {result ? (
            <Button
              variant="primary"
              busy={run.isPending}
              disabled={!result.created && !result.updated}
              onClick={() => run.mutate()}
            >
              Import {plural(result.created + result.updated, "row")}
            </Button>
          ) : (
            <Button
              variant="primary"
              disabled={!file}
              busy={check.isPending}
              onClick={() => check.mutate()}
            >
              Check file
            </Button>
          )}
        </>
      }
    >
      <p className="mb-4 text-ink-2">
        Export your products first to get a file with the right columns. Rows
        with a slug that already exists update that product. New products are
        added as drafts.
      </p>
      <input
        ref={input}
        type="file"
        accept=".csv,text/csv"
        aria-label="CSV file"
        className="block w-full file:mr-3 file:h-10 file:rounded-control file:border file:border-solid file:border-line-strong/60 file:bg-surface file:px-4"
        onChange={(event) => {
          setFile(event.target.files?.[0] || null);
          check.reset();
        }}
      />
      {result && (
        <div className="mt-4" role="status">
          <p>
            {plural(result.created, "new product")} and{" "}
            {plural(result.updated, "update")} ready to import
          </p>
          {result.errors.length > 0 && (
            <>
              <p className="mt-3 font-medium text-bad">
                {plural(result.errors.length, "row")} will be skipped
              </p>
              <ul className="mt-1 max-h-48 overflow-y-auto">
                {result.errors.map((item) => (
                  <li key={item.line}>
                    Line {item.line}: {item.message}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </Dialog>
  );
}
