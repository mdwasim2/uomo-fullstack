import { DataTable, Filter, SearchBox, Toolbar } from "../components/DataTable";
import {
  Card,
  Empty,
  PageHeader,
  Skeleton,
  Status,
  Tabs,
} from "../components/ui";
import { label, money, PAYMENT_METHODS } from "../lib/format";
import { useList, useListState } from "../lib/hooks";
import type { List, Order } from "../lib/types";
import { orderColumns } from "./Orders";

type Payments = List<Order> & {
  totals: { received: number; outstanding: number; refunded: number };
};

export default function Payments() {
  const { values, set, page } = useListState();
  const query = useList<Order>("/payments", {
    search: values.search,
    paymentStatus: values.paymentStatus,
    paymentMethod: values.paymentMethod,
    page,
  });
  const totals = (query.data as Payments | undefined)?.totals;
  const [number, date, customer, , , total] = orderColumns;
  return (
    <>
      <PageHeader title="Payments" />
      <div className="mb-5 grid gap-5 sm:grid-cols-3">
        {(
          [
            ["Received", "received"],
            ["Still to collect", "outstanding"],
            ["Refunded", "refunded"],
          ] as const
        ).map(([title, key]) => (
          <div
            key={key}
            className="rounded-card border border-line bg-surface px-5 py-4"
          >
            <p className="text-ink-2">{title}</p>
            {totals ? (
              <p className="mt-1 text-[28px] leading-9 font-medium">
                {money(totals[key])}
              </p>
            ) : (
              <Skeleton className="mt-2 h-8 w-32" />
            )}
          </div>
        ))}
      </div>
      <Card flush>
        <Tabs
          label="Payment status"
          value={values.paymentStatus || ""}
          onChange={(paymentStatus) => set({ paymentStatus })}
          items={[
            { value: "", label: "All" },
            ...[
              "pending",
              "paid",
              "failed",
              "partially_refunded",
              "refunded",
            ].map((value) => ({ value, label: label(value) })),
          ]}
        />
        <Toolbar>
          <SearchBox
            label="Search number, name, phone or email"
            value={values.search || ""}
            onChange={(search) => set({ search })}
          />
          <Filter
            label="Any method"
            value={values.paymentMethod || ""}
            onChange={(paymentMethod) => set({ paymentMethod })}
            options={Object.entries(PAYMENT_METHODS).map(([value, name]) => ({
              value,
              label: name,
            }))}
          />
        </Toolbar>
        <DataTable
          label="Payments"
          query={query}
          rowLink={(row) => `/orders/${row._id}`}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          columns={[
            number,
            { ...date, sort: undefined },
            customer,
            {
              key: "method",
              label: "Method",
              render: (row) =>
                PAYMENT_METHODS[row.paymentMethod] || row.paymentMethod,
            },
            {
              key: "reference",
              label: "Reference",
              desktopOnly: true,
              render: (row) => (
                <span className="text-ink-2">
                  {row.paymentReference || "–"}
                </span>
              ),
            },
            {
              key: "status",
              label: "Payment",
              render: (row) => <Status value={row.paymentStatus} />,
            },
            { ...total, sort: undefined },
          ]}
          empty={
            <Empty title="No payments match">
              Try another status or method.
            </Empty>
          }
        />
      </Card>
    </>
  );
}
