import { useState } from "react";
import { Download } from "lucide-react";
import { BarList, RevenueChart, Stat } from "../components/charts";
import {
  Button,
  Card,
  Field,
  LoadError,
  PageHeader,
  PageSkeleton,
} from "../components/ui";
import { errorMessage } from "../lib/api";
import { label, money, number, PAYMENT_METHODS, plural } from "../lib/format";
import { useReport } from "./Overview";

const iso = (day: Date) =>
  `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

const presets = (): { label: string; from: string; to: string }[] => {
  const now = new Date();
  const back = (days: number) => new Date(now.getTime() - days * 86400000);
  return [
    { label: "Last 7 days", from: iso(back(6)), to: iso(now) },
    { label: "Last 30 days", from: iso(back(29)), to: iso(now) },
    {
      label: "This month",
      from: iso(new Date(now.getFullYear(), now.getMonth(), 1)),
      to: iso(now),
    },
    {
      label: "Last month",
      from: iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      to: iso(new Date(now.getFullYear(), now.getMonth(), 0)),
    },
    { label: "Last 12 months", from: iso(back(364)), to: iso(now) },
  ];
};

export default function Reports() {
  const [options] = useState(presets);
  const [range, setRange] = useState({
    from: options[1].from,
    to: options[1].to,
  });
  const query = useReport(range.from, range.to);
  const report = query.data;
  const preset = options.find(
    (item) => item.from === range.from && item.to === range.to,
  );

  const exportCsv = () => {
    if (!report) return;
    const rows = [
      ["Date", "Orders", "Revenue"],
      ...report.points.map((point) => [
        point.date,
        point.orders,
        point.revenue,
      ]),
    ];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([rows.map((row) => row.join(",")).join("\r\n")], {
        type: "text/csv",
      }),
    );
    link.download = `revenue-${range.from}-to-${range.to}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  return (
    <>
      <PageHeader
        title="Reports"
        actions={
          <Button icon={Download} disabled={!report} onClick={exportCsv}>
            Export CSV
          </Button>
        }
      />
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <select
          aria-label="Period"
          className="control w-auto"
          value={preset?.label || ""}
          onChange={(event) => {
            const next = options.find(
              (item) => item.label === event.target.value,
            );
            if (next) setRange({ from: next.from, to: next.to });
          }}
        >
          {!preset && <option value="">Custom dates</option>}
          {options.map((item) => (
            <option key={item.label}>{item.label}</option>
          ))}
        </select>
        <Field label="From" className="flex items-center gap-2 [&_label]:mb-0">
          {(props) => (
            <input
              {...props}
              type="date"
              className="control w-auto"
              value={range.from}
              max={range.to}
              onChange={(event) =>
                event.target.value &&
                setRange({ ...range, from: event.target.value })
              }
            />
          )}
        </Field>
        <Field label="To" className="flex items-center gap-2 [&_label]:mb-0">
          {(props) => (
            <input
              {...props}
              type="date"
              className="control w-auto"
              value={range.to}
              min={range.from}
              onChange={(event) =>
                event.target.value &&
                setRange({ ...range, to: event.target.value })
              }
            />
          )}
        </Field>
      </div>
      {query.isError && !report ? (
        <LoadError
          message={errorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : !report ? (
        <PageSkeleton />
      ) : (
        <div
          className={
            query.isPlaceholderData ? "space-y-5 opacity-60" : "space-y-5"
          }
        >
          <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-5">
            {(
              [
                ["Revenue", "revenue", money],
                ["Orders", "orders", number],
                ["Items sold", "units", number],
                ["Average order", "averageOrder", money],
                ["New customers", "newCustomers", number],
              ] as const
            ).map(([title, key, format]) => (
              <Stat
                key={key}
                label={title}
                value={format(Math.round(report.totals[key]))}
                current={report.totals[key]}
                previous={report.previousTotals[key]}
                period={plural(report.days, "day")}
              />
            ))}
          </div>
          <Card
            title="Revenue"
            description="Orders placed, less refunds and cancelled orders"
          >
            <RevenueChart report={report} />
          </Card>
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
            <Ranked
              title="Products"
              rows={report.products.map((item) => ({
                key: item._id,
                label: item.name,
                value: item.revenue,
                detail: `${item.units} sold`,
                image: item.image || "",
                to: item.exists ? `/products/${item._id}` : undefined,
              }))}
            />
            <Ranked
              title="Categories"
              rows={report.categories.map((item) => ({
                key: item._id,
                label: item._id,
                value: item.revenue,
                detail: `${item.units} sold`,
              }))}
            />
            <Ranked
              title="Delivery districts"
              rows={report.districts.map((item) => ({
                key: item._id || "none",
                label: item._id || "Not given",
                value: item.revenue,
                detail: plural(item.orders, "order"),
              }))}
            />
            <Ranked
              title="Payment methods"
              rows={report.methods.map((item) => ({
                key: item._id,
                label: PAYMENT_METHODS[item._id] || item._id,
                value: item.revenue,
                detail: plural(item.orders, "order"),
              }))}
            />
            <Ranked
              title="Orders by status"
              format={number}
              rows={Object.entries(report.statuses)
                .sort(([, a], [, b]) => b - a)
                .map(([key, value]) => ({ key, label: label(key), value }))}
            />
          </div>
        </div>
      )}
    </>
  );
}

function Ranked({
  title,
  ...list
}: { title: string } & Parameters<typeof BarList>[0]) {
  return (
    <Card title={title}>
      {list.rows.length ? (
        <BarList {...list} />
      ) : (
        <p className="text-ink-2">No sales in this period</p>
      )}
    </Card>
  );
}
