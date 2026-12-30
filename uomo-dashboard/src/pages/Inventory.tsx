import { useState } from "react";
import { Link } from "react-router";
import { DataTable, SearchBox, Toolbar } from "../components/DataTable";
import { Dialog } from "../components/Dialog";
import {
  Button,
  Card,
  Empty,
  Input,
  NumberInput,
  PageHeader,
  Select,
  Status,
  Tabs,
  Tag,
  Thumb,
} from "../components/ui";
import { api } from "../lib/api";
import { dateTime, label } from "../lib/format";
import { useAction, useList, useListState } from "../lib/hooks";

type Row = {
  _id: string;
  productId: string;
  variantId?: string;
  name: string;
  image?: string;
  color?: string;
  size?: string;
  sku?: string;
  stock: number;
  threshold: number;
  tracked: boolean;
};
type Movement = {
  _id: string;
  change: number;
  reason: string;
  note?: string;
  user?: { name: string };
  createdAt: string;
};

export default function Inventory() {
  const { values, set, page } = useListState();
  const [editing, setEditing] = useState<Row | null>(null);
  const query = useList<Row>("/inventory", {
    search: values.search,
    level: values.level,
    page,
  });
  const counts = query.data?.counts;
  return (
    <>
      <PageHeader title="Inventory" />
      <Card flush>
        <Tabs
          label="Stock level"
          value={values.level || ""}
          onChange={(level) => set({ level })}
          items={[
            { value: "", label: "All", count: counts?.all },
            { value: "low", label: "Low", count: counts?.low },
            { value: "out", label: "Out of stock", count: counts?.out },
          ]}
        />
        <Toolbar>
          <SearchBox
            key={values.search ? "linked" : "typed"}
            label="Search product or SKU"
            value={values.search || ""}
            onChange={(search) => set({ search })}
          />
        </Toolbar>
        <DataTable
          label="Inventory"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          onRowClick={setEditing}
          columns={[
            {
              key: "name",
              label: "Item",
              render: (row) => (
                <span className="flex items-center gap-3">
                  <Thumb src={row.image} size={40} />
                  <span>
                    <Link
                      to={`/products/${row.productId}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {row.name}
                    </Link>
                    <span className="block text-sm text-muted">
                      {[row.color, row.size].filter(Boolean).join(", ")}
                    </span>
                  </span>
                </span>
              ),
            },
            {
              key: "sku",
              label: "SKU",
              render: (row) =>
                row.sku ? (
                  <Tag>{row.sku}</Tag>
                ) : (
                  <span className="text-muted">–</span>
                ),
            },
            {
              key: "level",
              label: "Level",
              render: (row) =>
                !row.tracked ? (
                  <Status value="untracked">Not counted</Status>
                ) : row.stock <= 0 ? (
                  <Status value="out">Out of stock</Status>
                ) : row.stock <= row.threshold ? (
                  <Status value="low">Low</Status>
                ) : (
                  <Status value="active">In stock</Status>
                ),
            },
            {
              key: "stock",
              label: "In stock",
              align: "right",
              render: (row) => (row.tracked ? row.stock : "–"),
            },
            {
              key: "action",
              label: "",
              align: "right",
              render: (row) => (
                <Button small onClick={() => setEditing(row)}>
                  Adjust
                </Button>
              ),
            },
          ]}
          empty={
            <Empty title="Nothing here">
              No items match this search or level.
            </Empty>
          }
        />
      </Card>
      {editing && (
        <AdjustDrawer row={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}

const REASON: Record<string, string> = {
  sale: "Sold",
  cancellation: "Order cancelled",
  return: "Returned",
  restock: "New stock",
  correction: "Correction",
  damaged: "Damaged or lost",
  import: "Imported from a file",
};

function AdjustDrawer({ row, onClose }: { row: Row; onClose: () => void }) {
  const [direction, setDirection] = useState("add");
  const [amount, setAmount] = useState(0);
  const [reason, setReason] = useState("restock");
  const [note, setNote] = useState("");
  const history = useList<Movement>("/inventory/movements", {
    product: row.productId,
    variant: row.variantId,
    limit: 20,
  });
  const change = direction === "add" ? amount : -amount;
  const adjust = useAction(
    () =>
      api.post("/inventory/adjust", {
        productId: row.productId,
        variantId: row.variantId,
        change,
        reason,
        note,
      }),
    {
      refresh: ["/inventory", "/products", "/analytics"],
      done: "Stock updated",
      onDone: onClose,
    },
  );
  return (
    <Dialog
      drawer
      title="Adjust stock"
      onClose={onClose}
      onSubmit={() => adjust.mutate()}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            variant="primary"
            disabled={!amount}
            busy={adjust.isPending}
          >
            Save
          </Button>
        </>
      }
    >
      <p className="font-medium">
        {[row.name, row.color, row.size].filter(Boolean).join(", ")}
      </p>
      <p className="mb-5 text-ink-2">
        {row.stock} in stock
        {amount > 0 && `, ${row.stock + change} after this change`}
      </p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <Select
          label="Change"
          value={direction}
          onChange={(event) => {
            setDirection(event.target.value);
            setReason(event.target.value === "add" ? "restock" : "correction");
          }}
          options={[
            { value: "add", label: "Add" },
            { value: "remove", label: "Remove" },
          ]}
        />
        <NumberInput
          label="Quantity"
          step={1}
          max={direction === "remove" ? row.stock : undefined}
          value={amount}
          onChange={setAmount}
        />
        <Select
          label="Reason"
          className="col-span-2"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          options={(direction === "add"
            ? ["restock", "return", "correction"]
            : ["correction", "damaged"]
          ).map((value) => ({ value, label: REASON[value] }))}
        />
        <Input
          label="Note"
          className="col-span-2"
          required={false}
          maxLength={200}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
      <h3 className="mt-8 mb-2">Recent changes</h3>
      {history.data?.items.length ? (
        <ul>
          {history.data.items.map((item) => (
            <li
              key={item._id}
              className="flex justify-between gap-4 border-t border-line py-2"
            >
              <span>
                {REASON[item.reason] || label(item.reason)}
                <span className="block text-sm text-muted">
                  {[item.user?.name, dateTime(item.createdAt), item.note]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>
              <span className="tabular-nums">
                {item.change > 0
                  ? `+${item.change}`
                  : `−${Math.abs(item.change)}`}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-2">
          {history.isPending ? "Loading" : "No changes yet"}
        </p>
      )}
    </Dialog>
  );
}
