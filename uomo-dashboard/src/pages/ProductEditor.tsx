import { useState, type KeyboardEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Copy, ExternalLink, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useConfirm } from "../components/Dialog";
import { ImagesField, MediaDialog } from "../components/MediaPicker";
import { ProductPicker } from "../components/ProductPicker";
import { RichText } from "../components/RichText";
import { SaveBar } from "../components/SaveBar";
import {
  Button,
  ButtonLink,
  Card,
  IconButton,
  Input,
  LoadError,
  NumberInput,
  PageHeader,
  PageSkeleton,
  Select,
  Status,
  Switch,
  Textarea,
  Thumb,
} from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { money, STORE_URL } from "../lib/format";
import { useAction, useDraft, useItem, useLeaveGuard } from "../lib/hooks";
import type { List, Product, Subcategory, Variant } from "../lib/types";
import { productState, useCategories } from "./Products";

type Form = {
  name: string;
  slug: string;
  description: string;
  regularPrice: number;
  salePrice: number;
  costPrice: number;
  sku: string;
  barcode: string;
  trackInventory: boolean;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  brand: string;
  category: string;
  subcategory: string;
  status: "draft" | "published";
  isFeatured: boolean;
  tags: string[];
  attributes: { name: string; value: string }[];
  relatedProducts: string[];
  seo: { title: string; description: string };
  variants: Variant[];
};

const NEW: Form = {
  name: "",
  slug: "",
  description: "",
  regularPrice: 0,
  salePrice: 0,
  costPrice: 0,
  sku: "",
  barcode: "",
  trackInventory: true,
  stock: 0,
  lowStockThreshold: 5,
  images: [],
  brand: "",
  category: "",
  subcategory: "",
  status: "published",
  isFeatured: false,
  tags: [],
  attributes: [],
  relatedProducts: [],
  seo: { title: "", description: "" },
  variants: [],
};

const toForm = (product: Product): Form => {
  const onSale = (product.compareAtPrice || 0) > product.price;
  return {
    name: product.name,
    slug: product.slug,
    description: product.description || "",
    regularPrice: onSale ? product.compareAtPrice! : product.price,
    salePrice: onSale ? product.price : 0,
    costPrice: product.costPrice || 0,
    sku: product.sku || "",
    barcode: product.barcode || "",
    trackInventory: product.trackInventory !== false,
    stock: product.stock,
    lowStockThreshold: product.lowStockThreshold ?? 5,
    images: product.images || [],
    brand: product.brand || "",
    category: product.category || "",
    subcategory: product.subcategory || "",
    status: product.status || "published",
    isFeatured: Boolean(product.isFeatured),
    tags: product.tags || [],
    attributes: product.attributes || [],
    relatedProducts: (product.relatedProducts || []).map((item) => item._id),
    seo: {
      title: product.seo?.title || "",
      description: product.seo?.description || "",
    },
    variants: (product.variants || []).map((item) => ({
      _id: item._id,
      color: item.color || "",
      size: item.size || "",
      sku: item.sku || "",
      price: item.price || 0,
      stock: item.stock || 0,
      images: item.images || [],
      isActive: item.isActive !== false,
    })),
  };
};

/**
 * What is sent. Stock goes along only when it was edited here, so saving a
 * description never undoes a sale made since the page was opened.
 */
const toBody = (
  form: Form,
  original: Form | undefined,
  canSeeCost: boolean,
) => {
  const { regularPrice, salePrice, costPrice, stock, variants, slug, ...rest } =
    form;
  const isSale = salePrice > 0;
  const before = new Map(
    original?.variants.map((item) => [item._id, item.stock]),
  );
  return {
    ...rest,
    ...(slug && { slug }),
    price: isSale ? salePrice : regularPrice,
    compareAtPrice: isSale ? regularPrice : 0,
    ...(canSeeCost && { costPrice }),
    ...((!original || original.stock !== stock) && { stock }),
    variants: variants.map(({ stock: count, ...item }) => ({
      ...item,
      ...((!item._id || before.get(item._id) !== count) && { stock: count }),
    })),
  };
};

export default function ProductEditor() {
  const { id } = useParams();
  const isNew = id === "new";
  const query = useItem<Product>(`/products/admin/${id}`, !isNew);
  if (query.isError) {
    return (
      <LoadError
        message={errorMessage(query.error)}
        onRetry={() => query.refetch()}
      />
    );
  }
  if (!isNew && !query.data) return <PageSkeleton />;
  return <Editor key={id} product={query.data} />;
}

function Editor({ product }: { product?: Product }) {
  const { can, isMerchant } = useAuth();
  const canSeeCost = isMerchant || can("products.cost");
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [source, setSource] = useState<Form>(() =>
    product ? toForm(product) : NEW,
  );
  const { draft, setDraft, isDirty, reset, accept } = useDraft(source);
  const form = draft!;
  const guard = useLeaveGuard(isDirty);
  const [error, setError] = useState("");

  const categories = useCategories();
  const categoryId = categories.data?.find(
    (item) => item.title === form.category,
  )?._id;
  const subcategories = useQuery({
    queryKey: ["/subcategories", "of", categoryId],
    queryFn: () =>
      api.get<List<Subcategory>>("/subcategories", {
        category: categoryId,
        limit: 500,
      }),
    enabled: Boolean(categoryId),
  });
  const brands = useQuery({
    queryKey: ["/brands", "options", isMerchant],
    queryFn: () =>
      api.get<List<{ _id: string; name: string; status: string }>>(
        isMerchant ? "/brands/merchant/my-brands" : "/brands",
        { status: "approved", limit: 500 },
      ),
  });

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setDraft({ ...form, [key]: value });

  const save = useAction(
    (values: Form) => {
      const body = toBody(values, product && source, canSeeCost);
      return product
        ? api.put<Product>(`/products/${product._id}`, body)
        : api.post<Product>("/products", body);
    },
    {
      quiet: true,
      refresh: ["/products", "/inventory", "/analytics"],
      done: () =>
        isMerchant && !product ? "Product sent for approval" : "Product saved",
      onDone: (saved) => {
        setError("");
        if (!product) {
          guard.allowLeave();
          navigate(`/products/${saved._id}`, { replace: true });
          return;
        }
        const next = toForm(saved);
        // The save answer lists related products as ids
        next.relatedProducts = form.relatedProducts;
        setSource(next);
        accept(next);
      },
    },
  );
  const submit = () => {
    const problem = !form.name.trim()
      ? "Enter a product name"
      : !form.regularPrice
        ? "Enter a price"
        : form.salePrice >= form.regularPrice && form.salePrice
          ? "The sale price must be below the regular price"
          : "";
    setError(problem);
    if (!problem) save.mutate(form);
  };
  const duplicate = useAction(
    () => api.post<Product>(`/products/${product!._id}/duplicate`),
    {
      refresh: ["/products"],
      done: "Copied as a draft",
      onDone: (copy) => navigate(`/products/${copy._id}`),
    },
  );
  const remove = useAction(() => api.delete(`/products/${product!._id}`), {
    refresh: ["/products", "/inventory"],
    done: "Product deleted",
    onDone: () => {
      guard.allowLeave();
      navigate("/products");
    },
  });
  const approve = useAction(
    () =>
      api.put("/products/admin/bulk", {
        ids: [product!._id],
        action: "approve",
      }),
    { refresh: ["/products", "/analytics"], done: "Product approved" },
  );

  const price = form.salePrice || form.regularPrice;
  const margin =
    canSeeCost && form.costPrice > 0 && price > 0
      ? `${Math.round(((price - form.costPrice) / price) * 100)}% margin, ${money(price - form.costPrice)} per item`
      : undefined;
  const state = product && productState(product);
  const message = error || (save.isError ? errorMessage(save.error) : "");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <title>{`${product?.name || "New product"} | Uomo admin`}</title>
      <PageHeader
        back={{ to: "/products", label: "Products" }}
        title={
          <>
            {product?.name || "New product"}
            {state && state !== "published" && (
              <Status value={state}>
                {state === "pending" ? "Waiting for approval" : undefined}
              </Status>
            )}
          </>
        }
        actions={
          <>
            {product && (
              <>
                {state === "published" && (
                  <ButtonLink
                    external
                    icon={ExternalLink}
                    to={`${STORE_URL}/shop-single/${product.slug}`}
                  >
                    View
                  </ButtonLink>
                )}
                <Button
                  icon={Copy}
                  busy={duplicate.isPending}
                  onClick={() => duplicate.mutate()}
                >
                  Duplicate
                </Button>
                {state === "pending" && !isMerchant && (
                  <Button
                    busy={approve.isPending}
                    onClick={() => approve.mutate()}
                  >
                    Approve
                  </Button>
                )}
              </>
            )}
            <Button
              type="submit"
              variant="primary"
              busy={save.isPending}
              disabled={Boolean(product) && !isDirty}
            >
              {product
                ? "Save"
                : isMerchant
                  ? "Send for approval"
                  : "Add product"}
            </Button>
          </>
        }
      />
      {message && (
        <p
          role="alert"
          className="mb-5 rounded-control bg-bad-soft px-4 py-3 text-bad"
        >
          {message}
        </p>
      )}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="min-w-0 space-y-5 xl:col-span-2">
          <Card>
            <div className="space-y-4">
              <Input
                label="Name"
                required
                maxLength={200}
                value={form.name}
                onChange={(event) => set("name", event.target.value)}
              />
              <RichText
                label="Description"
                value={form.description}
                onChange={(description) =>
                  setDraft((current) => ({ ...current!, description }))
                }
              />
            </div>
          </Card>
          <Card title="Images">
            <ImagesField
              value={form.images}
              onChange={(images) => set("images", images)}
            />
          </Card>
          <Card title="Price">
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberInput
                label="Regular price"
                prefix="৳"
                required
                value={form.regularPrice}
                onChange={(value) => set("regularPrice", value)}
              />
              <NumberInput
                label="Sale price"
                prefix="৳"
                hint="Leave empty when not on sale"
                value={form.salePrice}
                onChange={(value) => set("salePrice", value)}
              />
              {canSeeCost && (
                <NumberInput
                  label="Cost price"
                  prefix="৳"
                  hint={margin || "Never shown to customers"}
                  value={form.costPrice}
                  onChange={(value) => set("costPrice", value)}
                />
              )}
            </div>
          </Card>
          <Variants
            value={form.variants}
            onChange={(variants) => set("variants", variants)}
            basePrice={price}
          />
          <Card title="Stock">
            <div className="space-y-4">
              <Switch
                label="Count stock"
                hint="Turn off for items you can always make or reorder"
                checked={form.trackInventory}
                onChange={(value) => set("trackInventory", value)}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="SKU"
                  value={form.sku}
                  onChange={(event) => set("sku", event.target.value)}
                />
                <Input
                  label="Barcode"
                  value={form.barcode}
                  onChange={(event) => set("barcode", event.target.value)}
                />
                {form.trackInventory && (
                  <>
                    {form.variants.length === 0 && (
                      <NumberInput
                        label="In stock"
                        step={1}
                        required
                        value={form.stock}
                        onChange={(value) => set("stock", value)}
                      />
                    )}
                    <NumberInput
                      label="Low stock alert at"
                      step={1}
                      required
                      value={form.lowStockThreshold}
                      onChange={(value) => set("lowStockThreshold", value)}
                    />
                  </>
                )}
              </div>
            </div>
          </Card>
          <Card
            title="Details"
            description="Shown on the product page, such as material or care"
          >
            <Attributes
              value={form.attributes}
              onChange={(attributes) => set("attributes", attributes)}
            />
          </Card>
          <Card title="Search engines">
            <div className="space-y-4">
              <Input
                label="Page address"
                hint={`${STORE_URL.replace(/^https?:\/\//, "")}/shop-single/${form.slug || "made-from-the-name"}`}
                value={form.slug}
                onChange={(event) => set("slug", event.target.value)}
              />
              <Input
                label="Title"
                placeholder={form.name}
                hint={`${form.seo.title.length} of about 60 characters`}
                maxLength={120}
                value={form.seo.title}
                onChange={(event) =>
                  set("seo", { ...form.seo, title: event.target.value })
                }
              />
              <Textarea
                label="Description"
                rows={2}
                hint={`${form.seo.description.length} of about 155 characters`}
                maxLength={320}
                value={form.seo.description}
                onChange={(event) =>
                  set("seo", { ...form.seo, description: event.target.value })
                }
              />
            </div>
          </Card>
        </div>
        <div className="min-w-0 space-y-5">
          <Card title="Visibility">
            <div className="space-y-4">
              <Select
                label="Status"
                value={form.status}
                onChange={(event) =>
                  set("status", event.target.value as Form["status"])
                }
                options={[
                  { value: "published", label: "Published" },
                  { value: "draft", label: "Draft, hidden from the store" },
                ]}
              />
              {!isMerchant && (
                <Switch
                  label="Featured"
                  hint="Can be shown in a homepage section"
                  checked={form.isFeatured}
                  onChange={(value) => set("isFeatured", value)}
                />
              )}
            </div>
          </Card>
          <Card title="Organise">
            <div className="space-y-4">
              <Select
                label="Category"
                value={form.category}
                onChange={(event) =>
                  setDraft({
                    ...form,
                    category: event.target.value,
                    subcategory: "",
                  })
                }
                options={withCurrent(
                  "None",
                  (categories.data || []).map((item) => item.title),
                  form.category,
                )}
              />
              <Select
                label="Subcategory"
                value={form.subcategory}
                disabled={!form.category}
                onChange={(event) => set("subcategory", event.target.value)}
                options={withCurrent(
                  "None",
                  (subcategories.data?.items || []).map((item) => item.title),
                  form.subcategory,
                )}
              />
              <Select
                label="Brand"
                value={form.brand}
                onChange={(event) => set("brand", event.target.value)}
                options={withCurrent(
                  "None",
                  (brands.data?.items || [])
                    .filter((item) => item.status === "approved")
                    .map((item) => item.name),
                  form.brand,
                )}
              />
              <Tags value={form.tags} onChange={(tags) => set("tags", tags)} />
            </div>
          </Card>
          <Card title="Related products">
            <ProductPicker
              label="Shown under this product"
              hint="Leave empty to show others from the same category"
              max={12}
              exclude={product?._id}
              value={form.relatedProducts}
              onChange={(ids) => set("relatedProducts", ids)}
            />
          </Card>
          {product && (
            <Button
              variant="danger"
              icon={Trash2}
              busy={remove.isPending}
              onClick={async () => {
                if (
                  await confirm({
                    title: `Delete ${product.name}?`,
                    body: "Past orders keep their details. This cannot be undone.",
                    confirm: "Delete",
                    danger: true,
                  })
                ) {
                  remove.mutate();
                }
              }}
            >
              Delete product
            </Button>
          )}
        </div>
      </div>
      <SaveBar
        guard={guard}
        isDirty={isDirty}
        isSaving={save.isPending}
        onSave={submit}
        onReset={product && reset}
        label={product ? "Save" : "Add product"}
      />
    </form>
  );
}

/** Keep a value that is no longer in the list, instead of silently losing it. */
const withCurrent = (none: string, names: string[], current: string) =>
  ["", ...new Set(current ? [current, ...names] : names)].map((name) => ({
    value: name,
    label: name || none,
  }));

function Tags({
  value,
  onChange,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const [text, setText] = useState("");
  const add = () => {
    const tags = text
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (tags.length) onChange([...new Set([...value, ...tags])]);
    setText("");
  };
  return (
    <div>
      <Input
        label="Tags"
        hint="Press Enter after each one"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onBlur={add}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          add();
        }}
      />
      {value.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {value.map((tag) => (
            <li
              key={tag}
              className="flex h-7 items-center gap-1 rounded bg-raised pr-1 pl-2"
            >
              {tag}
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                className="rounded p-0.5 text-muted hover:text-ink"
                onClick={() => onChange(value.filter((item) => item !== tag))}
              >
                <X size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Attributes({
  value,
  onChange,
}: {
  value: Form["attributes"];
  onChange: (value: Form["attributes"]) => void;
}) {
  const edit = (index: number, change: Partial<Form["attributes"][number]>) =>
    onChange(
      value.map((item, other) =>
        other === index ? { ...item, ...change } : item,
      ),
    );
  return (
    <div className="space-y-2">
      {value.map((item, index) => (
        <div key={index} className="flex gap-2">
          <input
            className="control max-w-40"
            aria-label="Detail"
            placeholder="Material"
            required
            value={item.name}
            onChange={(event) => edit(index, { name: event.target.value })}
          />
          <input
            className="control"
            aria-label="Value"
            placeholder="100% cotton"
            value={item.value}
            onChange={(event) => edit(index, { value: event.target.value })}
          />
          <IconButton
            icon={Trash2}
            label={`Remove ${item.name || "detail"}`}
            onClick={() =>
              onChange(value.filter((_, other) => other !== index))
            }
          />
        </div>
      ))}
      <Button
        small
        icon={Plus}
        onClick={() => onChange([...value, { name: "", value: "" }])}
      >
        Add detail
      </Button>
    </div>
  );
}

const splitList = (text: string) => [
  ...new Set(
    text
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  ),
];

function Variants({
  value,
  onChange,
  basePrice,
}: {
  value: Variant[];
  onChange: (value: Variant[]) => void;
  basePrice: number;
}) {
  const [colors, setColors] = useState("");
  const [sizes, setSizes] = useState("");
  const [picking, setPicking] = useState<number | null>(null);
  const edit = (index: number, change: Partial<Variant>) =>
    onChange(
      value.map((item, other) =>
        other === index ? { ...item, ...change } : item,
      ),
    );
  const key = (item: Pick<Variant, "color" | "size">) =>
    `${item.color.toLowerCase()}|${item.size.toLowerCase()}`;

  const generate = () => {
    const known = new Set(value.map(key));
    const added = (splitList(colors).length ? splitList(colors) : [""])
      .flatMap((color) =>
        (splitList(sizes).length ? splitList(sizes) : [""]).map((size) => ({
          color,
          size,
          sku: "",
          price: 0,
          stock: 0,
          images: [],
          isActive: true,
        })),
      )
      .filter((item) => (item.color || item.size) && !known.has(key(item)));
    onChange([...value, ...added]);
    setColors("");
    setSizes("");
  };

  return (
    <Card
      className="min-w-0"
      title="Colors and sizes"
      description={
        value.length
          ? "Each option has its own stock. Leave a price empty to use the product's price."
          : "Skip this when the product comes in one version"
      }
    >
      {value.length > 0 && (
        <div className="relative mb-5 overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="text-left text-sm text-muted">
              <tr>
                {["Image", "Color", "Size", "SKU", "Price", "Stock"].map(
                  (name) => (
                    <th
                      key={name}
                      scope="col"
                      className="pr-2 pb-1 font-normal"
                    >
                      {name}
                    </th>
                  ),
                )}
                <th>
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {value.map((item, index) => {
                const name =
                  [item.color, item.size].filter(Boolean).join(" ") || "option";
                return (
                  <tr key={item._id || `new-${index}`}>
                    <td className="py-1 pr-2">
                      <button
                        type="button"
                        aria-label={`Image for ${name}`}
                        className="flex size-10 items-center justify-center rounded border border-dashed border-line-strong text-muted"
                        onClick={() => setPicking(index)}
                      >
                        {item.images?.[0] ? (
                          <Thumb src={item.images[0]} size={38} />
                        ) : (
                          <ImagePlus size={16} strokeWidth={1.5} aria-hidden />
                        )}
                      </button>
                    </td>
                    {(["color", "size", "sku"] as const).map((field) => (
                      <td key={field} className="py-1 pr-2">
                        <input
                          className="control"
                          aria-label={`${field === "sku" ? "SKU" : field} for ${name}`}
                          value={item[field]}
                          onChange={(event) =>
                            edit(index, { [field]: event.target.value })
                          }
                        />
                      </td>
                    ))}
                    {(["price", "stock"] as const).map((field) => (
                      <td key={field} className="w-28 py-1 pr-2">
                        <input
                          type="number"
                          min={0}
                          step={field === "stock" ? 1 : "any"}
                          className="control tabular-nums"
                          aria-label={`${field} for ${name}`}
                          placeholder={
                            field === "price" ? String(basePrice || "") : "0"
                          }
                          value={item[field] || ""}
                          onWheel={(event) => event.currentTarget.blur()}
                          onChange={(event) =>
                            edit(index, { [field]: Number(event.target.value) })
                          }
                        />
                      </td>
                    ))}
                    <td>
                      <IconButton
                        icon={Trash2}
                        label={`Remove ${name}`}
                        onClick={() =>
                          onChange(value.filter((_, other) => other !== index))
                        }
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <Input
          label="Colors"
          placeholder="Black, Grey"
          value={colors}
          onChange={(event) => setColors(event.target.value)}
        />
        <Input
          label="Sizes"
          placeholder="S, M, L"
          value={sizes}
          onChange={(event) => setSizes(event.target.value)}
        />
        <Button
          icon={Plus}
          disabled={!colors.trim() && !sizes.trim()}
          onClick={generate}
        >
          Add options
        </Button>
      </div>
      {picking !== null && (
        <MediaDialog
          multiple
          onClose={() => setPicking(null)}
          onPick={(images) => edit(picking, { images })}
        />
      )}
    </Card>
  );
}
