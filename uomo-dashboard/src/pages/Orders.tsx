import { useState } from "react";
import { Link } from "react-router";
import { Download } from "lucide-react";
import {
  DataTable,
  Filter,
  SearchBox,
  Toolbar,
  type Column,
} from "../components/DataTable";
import { useConfirm } from "../components/Dialog";
import {
  Button,
  Card,
  Empty,
  PageHeader,
  Status,
  Tabs,
  Tag,
} from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import {
  customerName,
  dateTime,
  label,
  money,
  orderNumber,
  PAYMENT_METHODS,
  plural,
} from "../lib/format";
import { useAction, useList, useListState } from "../lib/hooks";
import type { Order } from "../lib/types";

export const orderColumns: Column<Order>[] = [
  {
    key: "number",
    label: "Order",
    render: (row) => (
      <Link
        to={`/orders/${row._id}`}
        aria-label={`Order ${orderNumber(row._id)}`}
      >
        <Tag>{orderNumber(row._id)}</Tag>
      </Link>
    ),
  },
  {
    key: "date",
    label: "Placed",
    sort: "createdAt",
    className: "whitespace-nowrap text-ink-2",
    render: (row) => dateTime(row.createdAt),
  },
  { key: "customer", label: "Customer", render: customerName },
  {
    key: "status",
    label: "Status",
    render: (row) => <Status value={row.status} />,
  },
  {
    key: "payment",
    label: "Payment",
    render: (row) => (
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <Status value={row.paymentStatus} />
        <span className="text-sm text-muted">
          {PAYMENT_METHODS[row.paymentMethod] || row.paymentMethod}
        </span>
      </span>
    ),
  },
  {
    key: "total",
    label: "Total",
    sort: "total",
    align: "right",
    render: (row) => money(row.total),
  },
];

const TABS = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

export default function Orders() {
  const { can } = useAuth();
  const { values, set, page } = useListState();
  const [selected, setSelected] = useState<string[]>([]);
  const confirm = useConfirm();
  const filters = {
    status: values.status,
    paymentStatus: values.paymentStatus,
    paymentMethod: values.paymentMethod,
    search: values.search,
    from: values.from,
    to: values.to,
  };
  const query = useList<Order>("/orders", {
    ...filters,
    sort: values.sort,
    page,
  });
  const counts = query.data?.counts || {};
  const change = (next: Record<string, string>) => {
    setSelected([]);
    set(next);
  };

  const bulk = useAction(
    (status: string) =>
      api.put<{ updated: number; failed: { message: string }[] }>(
        "/orders/bulk",
        {
          ids: selected,
          status,
        },
      ),
    {
      refresh: ["/orders", "/analytics", "/payments"],
      done: ({ updated, failed }) =>
        failed.length
          ? `${plural(updated, "order")} updated. ${failed.length} not changed: ${failed[0].message}`
          : `${plural(updated, "order")} updated`,
      onDone: () => setSelected([]),
    },
  );
  const download = useAction(() =>
    api.download("/orders/export", "orders.csv", filters),
  );

  return (
    <>
      <PageHeader
        title="Orders"
        actions={
          <Button
            icon={Download}
            busy={download.isPending}
            onClick={() => download.mutate()}
          >
            Export CSV
          </Button>
        }
      />
      <Card flush>
        <Tabs
          label="Order status"
          value={values.status || ""}
          onChange={(status) => change({ status })}
          items={[
            {
              value: "",
              label: "All",
              count: Object.values(counts).reduce(
                (sum, count) => sum + count,
                0,
              ),
            },
            ...TABS.map((value) => ({
              value,
              label: label(value),
              count: counts[value] || 0,
            })),
          ]}
        />
        {selected.length > 0 ? (
          <Toolbar>
            <span className="mr-2">{selected.length} selected</span>
            {["processing", "shipped", "delivered"].map((status) => (
              <Button
                key={status}
                busy={bulk.isPending && bulk.variables === status}
                onClick={() => bulk.mutate(status)}
              >
                Mark as {status}
              </Button>
            ))}
            <Button
              variant="danger"
              onClick={async () => {
                if (
                  await confirm({
                    title: `Cancel ${plural(selected.length, "order")}?`,
                    body: "Their items go back into stock. A cancelled order cannot be reopened.",
                    confirm: "Cancel orders",
                    danger: true,
                  })
                ) {
                  bulk.mutate("cancelled");
                }
              }}
            >
              Cancel orders
            </Button>
            <Button variant="quiet" onClick={() => setSelected([])}>
              Clear
            </Button>
          </Toolbar>
        ) : (
          <Toolbar>
            <SearchBox
              label="Search number, name, phone or email"
              value={values.search || ""}
              onChange={(search) => change({ search })}
            />
            <Filter
              label="Any payment"
              value={values.paymentStatus || ""}
              onChange={(paymentStatus) => change({ paymentStatus })}
              options={[
                "pending",
                "paid",
                "failed",
                "partially_refunded",
                "refunded",
              ].map((value) => ({ value, label: label(value) }))}
            />
            <Filter
              label="Any method"
              value={values.paymentMethod || ""}
              onChange={(paymentMethod) => change({ paymentMethod })}
              options={Object.entries(PAYMENT_METHODS).map(([value, name]) => ({
                value,
                label: name,
              }))}
            />
            <input
              type="date"
              aria-label="Placed from"
              className="control w-auto"
              value={values.from || ""}
              onChange={(event) => change({ from: event.target.value })}
            />
            <input
              type="date"
              aria-label="Placed until"
              className="control w-auto"
              value={values.to || ""}
              onChange={(event) => change({ to: event.target.value })}
            />
          </Toolbar>
        )}
        <DataTable
          label="Orders"
          query={query}
          columns={orderColumns}
          rowLink={(row) => `/orders/${row._id}`}
          selected={can("orders.manage") ? selected : undefined}
          onSelect={setSelected}
          page={page}
          onPage={(next) => change({ page: String(next) })}
          sort={values.sort || "-createdAt"}
          onSort={(sort) => change({ sort })}
          empty={
            Object.values(filters).some(Boolean) ? (
              <Empty
                title="No orders match"
                action={
                  <Button
                    onClick={() =>
                      change(
                        Object.fromEntries(
                          Object.keys(filters).map((key) => [key, ""]),
                        ),
                      )
                    }
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <Empty title="No orders yet">
                Orders from your store appear here.
              </Empty>
            )
          }
        />
      </Card>
    </>
  );
}
