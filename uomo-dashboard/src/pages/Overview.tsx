import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { BarList, RevenueChart, Stat } from "../components/charts";
import { DataTable } from "../components/DataTable";
import { Dialog } from "../components/Dialog";
import {
  Button,
  ButtonLink,
  Card,
  Empty,
  LoadError,
  NumberInput,
  PageHeader,
  Skeleton,
  Status,
  Thumb,
} from "../components/ui";
import { useTasks, type Tasks } from "../layout/AppLayout";
import { api, errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { money, number, plural } from "../lib/format";
import { useAction, useList } from "../lib/hooks";
import type { Order, Product, Report } from "../lib/types";
import { orderColumns } from "./Orders";
import WebsiteOverview from "./WebsiteOverview";

const DAYS = [7, 30, 90];
const dayString = (daysAgo: number) => {
  const day = new Date(Date.now() - daysAgo * 86400000);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
};

export const useReport = (from: string, to: string) =>
  useQuery({
    queryKey: ["/analytics/report", from, to],
    queryFn: () => api.get<Report>("/analytics/report", { from, to }),
    placeholderData: (previous) => previous,
  });

export default function Overview() {
  const auth = useAuth();
  if (auth.isMerchant) return <MerchantOverview />;
  return (
    <>
      <PageHeader title="Overview" />
      <div className="space-y-5">
        <TaskList />
        {auth.can("reports.view") && <Sales />}
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
          {auth.can("orders.view") && (
            <div className="xl:col-span-2">
              <RecentOrders />
            </div>
          )}
          {auth.can("inventory.manage") && <StockAlerts />}
        </div>
        <WebsiteOverview />
      </div>
    </>
  );
}

const TASKS: {
  key: keyof Omit<Tasks, "stockItems">;
  to: string;
  text: (count: number) => string;
}[] = [
  {
    key: "orders",
    to: "/orders?status=pending",
    text: (n) => `${plural(n, "order")} to confirm`,
  },
  {
    key: "returns",
    to: "/returns?status=requested",
    text: (n) => `${plural(n, "return")} to review`,
  },
  {
    key: "messages",
    to: "/messages?status=new",
    text: (n) => `${plural(n, "new message")}`,
  },
  {
    key: "approvals",
    to: "/products?status=pending",
    text: (n) => `${plural(n, "merchant product")} to approve`,
  },
  {
    key: "merchants",
    to: "/merchants?status=pending",
    text: (n) => `${plural(n, "merchant")} to approve`,
  },
  {
    key: "outOfStock",
    to: "/inventory?level=out",
    text: (n) => `${plural(n, "item")} out of stock`,
  },
];

function TaskList() {
  const { data } = useTasks();
  const open = TASKS.filter((task) => data?.[task.key]);
  if (!data) return <Skeleton className="h-12" />;
  if (!open.length) {
    return <p className="text-ink-2">Nothing is waiting for you right now</p>;
  }
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Waiting for you">
      {open.map((task) => (
        <li key={task.key}>
          <Link
            to={task.to}
            className="flex h-10 items-center gap-1 rounded-control border border-line bg-surface pr-2 pl-4 transition-colors hover:border-line-strong"
          >
            {task.text(data[task.key])}
            <ChevronRight size={16} className="text-muted" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Sales() {
  const [days, setDays] = useState(30);
  const query = useReport(dayString(days - 1), dayString(0));
  const { data: report } = query;
  const period = `${days} days`;

  if (query.isError && !report) {
    return (
      <Card>
        <LoadError
          message={errorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      </Card>
    );
  }
  if (!report) return <Skeleton className="h-[480px]" />;
  const { totals, previousTotals } = report;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        <Stat
          label="Revenue"
          value={money(Math.round(totals.revenue))}
          current={totals.revenue}
          previous={previousTotals.revenue}
          period={period}
        />
        <Stat
          label="Orders"
          value={number(totals.orders)}
          current={totals.orders}
          previous={previousTotals.orders}
          period={period}
        />
        <Stat
          label="Average order"
          value={money(Math.round(totals.averageOrder))}
          current={totals.averageOrder}
          previous={previousTotals.averageOrder}
          period={period}
        />
        <Stat
          label="New customers"
          value={number(totals.newCustomers)}
          current={totals.newCustomers}
          previous={previousTotals.newCustomers}
          period={period}
        />
      </div>
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <Card
          className="xl:col-span-2"
          title="Revenue"
          description="Orders placed, less refunds and cancelled orders"
          actions={
            <div
              role="group"
              aria-label="Period"
              className="flex rounded-control border border-line p-0.5"
            >
              {DAYS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === days}
                  onClick={() => setDays(value)}
                  className={`h-8 rounded px-3 text-sm ${value === days ? "bg-raised font-medium" : "text-ink-2 hover:text-ink"}`}
                >
                  {value} days
                </button>
              ))}
            </div>
          }
        >
          <RevenueChart report={report} />
          <Targets />
        </Card>
        <Card
          title="Best sellers"
          description={`Last ${period}`}
          actions={<CardLink to="/reports">Reports</CardLink>}
        >
          {report.products.length ? (
            <BarList
              rows={report.products.slice(0, 6).map((item) => ({
                key: item._id,
                label: item.name,
                value: item.revenue,
                detail: `${item.units} sold`,
                image: item.image || "",
                to: item.exists ? `/products/${item._id}` : undefined,
              }))}
            />
          ) : (
            <p className="text-ink-2">No sales in this period</p>
          )}
        </Card>
      </div>
    </>
  );
}

type Target = {
  targetAmount: number;
  actualAmount: number;
  achievementPercent: number;
};

function Targets() {
  const { can } = useAuth();
  const { data } = useQuery({
    queryKey: ["/sales-targets/summary"],
    queryFn: () =>
      api.get<{ weekly: Target; monthly: Target }>("/sales-targets/summary"),
  });
  const [editing, setEditing] = useState<{
    weekly: number;
    monthly: number;
  } | null>(null);
  const save = useAction(
    (values: { weekly: number; monthly: number }) =>
      Promise.all(
        (["weekly", "monthly"] as const).map((period) =>
          api.put(`/sales-targets/${period}`, { targetAmount: values[period] }),
        ),
      ),
    {
      refresh: ["/sales-targets"],
      done: "Targets saved",
      onDone: () => setEditing(null),
    },
  );
  if (!data) return null;
  const rows = [
    { label: "This week", ...data.weekly },
    { label: "This month", ...data.monthly },
  ];
  return (
    <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-3 border-t border-line pt-4">
      {rows.map((row) => (
        <div key={row.label} className="min-w-52 flex-1">
          <div className="flex justify-between gap-3">
            <span>{row.label}</span>
            <span className="text-ink-2 tabular-nums">
              {money(Math.round(row.actualAmount))}
              {row.targetAmount > 0 && ` of ${money(row.targetAmount)}`}
            </span>
          </div>
          {row.targetAmount > 0 && (
            <div
              role="progressbar"
              aria-label={`${row.label}, progress to target`}
              aria-valuenow={Math.min(100, Math.round(row.achievementPercent))}
              className="mt-1.5 h-1.5 rounded-full bg-raised"
            >
              <div
                className="h-full rounded-full bg-ink"
                style={{ width: `${Math.min(100, row.achievementPercent)}%` }}
              />
            </div>
          )}
        </div>
      ))}
      {can("settings.manage") && (
        <Button
          small
          onClick={() =>
            setEditing({
              weekly: data.weekly.targetAmount,
              monthly: data.monthly.targetAmount,
            })
          }
        >
          {data.weekly.targetAmount || data.monthly.targetAmount
            ? "Edit targets"
            : "Set targets"}
        </Button>
      )}
      {editing && (
        <Dialog
          title="Sales targets"
          onClose={() => setEditing(null)}
          onSubmit={() => save.mutate(editing)}
          footer={
            <>
              <Button onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="primary" busy={save.isPending}>
                Save
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <NumberInput
              label="This week"
              prefix="৳"
              value={editing.weekly}
              onChange={(weekly) => setEditing({ ...editing, weekly })}
            />
            <NumberInput
              label="This month"
              prefix="৳"
              value={editing.monthly}
              onChange={(monthly) => setEditing({ ...editing, monthly })}
            />
          </div>
        </Dialog>
      )}
    </div>
  );
}

function RecentOrders() {
  const query = useList<Order>("/orders", { limit: 6 });
  return (
    <Card
      flush
      title="Recent orders"
      actions={<CardLink to="/orders">All orders</CardLink>}
    >
      <DataTable
        label="Recent orders"
        query={query}
        columns={orderColumns.filter((column) => column.key !== "payment")}
        rowLink={(row) => `/orders/${row._id}`}
        empty={<Empty title="No orders yet">New orders appear here.</Empty>}
      />
    </Card>
  );
}

function StockAlerts() {
  const { data } = useTasks();
  return (
    <Card
      title="Low stock"
      actions={<CardLink to="/inventory">Inventory</CardLink>}
    >
      {!data ? (
        <Skeleton className="h-48" />
      ) : data.stockItems.length ? (
        <ul className="space-y-3">
          {data.stockItems.map((item) => (
            <li key={item._id} className="flex items-center gap-3">
              <Thumb src={item.image} />
              <Link
                to={`/inventory?search=${encodeURIComponent(item.sku || item.name)}`}
                className="min-w-0 flex-1 underline-offset-4 hover:underline"
              >
                <span className="block truncate">{item.name}</span>
                <span className="block text-sm text-muted">
                  {[item.color, item.size].filter(Boolean).join(", ")}
                </span>
              </Link>
              <Status value={item.stock > 0 ? "low" : "out"}>
                {item.stock > 0 ? `${item.stock} left` : "Out of stock"}
              </Status>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-2">Everything is well stocked</p>
      )}
    </Card>
  );
}

function MerchantOverview() {
  const { user } = useAuth();
  const { data } = useList<Product>("/products/admin", { limit: 1 });
  const counts = data?.counts;
  return (
    <>
      <PageHeader
        title={user?.businessName || "Overview"}
        actions={
          <ButtonLink to="/products/new" variant="primary">
            Add product
          </ButtonLink>
        }
      />
      <div className="grid gap-5 sm:grid-cols-3">
        {(
          [
            ["On sale", "published"],
            ["Waiting for approval", "pending"],
            ["Drafts", "draft"],
          ] as const
        ).map(([label, key]) => (
          <Link
            key={key}
            to={`/products?status=${key}`}
            className="rounded-card border border-line bg-surface px-5 py-4 hover:border-line-strong"
          >
            <p className="text-ink-2">{label}</p>
            <p className="mt-1 text-[28px] leading-9 font-medium">
              {counts ? counts[key] : "–"}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}

const CardLink = ({ to, children }: { to: string; children: string }) => (
  <Link
    to={to}
    className="text-sm text-ink-2 underline underline-offset-4 hover:text-ink"
  >
    {children}
  </Link>
);
