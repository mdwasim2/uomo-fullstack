import { useQuery } from "@tanstack/react-query";
import { Filter, Toolbar } from "../../components/DataTable";
import {
  Card,
  Empty,
  LoadError,
  PageHeader,
  PageSkeleton,
  Status,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { number, plural } from "../../lib/format";
import { useListState } from "../../lib/hooks";

type Metric = {
  value: number;
  visits: number;
  rating: "good" | "fair" | "poor";
};
type Metrics = Record<string, Metric | null>;
export type Vitals = {
  days: number;
  all: Metrics;
  pages: { page: string; metrics: Metrics }[];
};

const seconds = (value: number) => `${(value / 1000).toFixed(1)} s`;
const milliseconds = (value: number) => `${number(Math.round(value))} ms`;
export const METRICS: {
  key: string;
  label: string;
  goal: string;
  format: (value: number) => string;
}[] = [
  {
    key: "LCP",
    label: "Main content shown",
    goal: "2.5 s or less",
    format: seconds,
  },
  {
    key: "INP",
    label: "Answer to a tap",
    goal: "200 ms or less",
    format: milliseconds,
  },
  {
    key: "CLS",
    label: "Layout movement",
    goal: "0.1 or less",
    format: (value) => value.toFixed(2),
  },
  {
    key: "FCP",
    label: "First sign of the page",
    goal: "1.8 s or less",
    format: seconds,
  },
  {
    key: "TTFB",
    label: "Server answer",
    goal: "800 ms or less",
    format: milliseconds,
  },
];

const RATING = {
  good: { status: "active", label: "Good" },
  fair: { status: "pending", label: "Could be better" },
  poor: { status: "failed", label: "Slow" },
};
const PAGES: Record<string, string> = {
  home: "Homepage",
  shop: "Shop",
  category: "Category",
  product: "Product",
  journal: "Journal",
  page: "Other pages",
  checkout: "Cart and checkout",
  account: "Account",
};

export const useVitals = (
  params: { days?: string; device?: string },
  enabled = true,
) =>
  useQuery({
    queryKey: ["/analytics/vitals", params],
    queryFn: () => api.get<Vitals>("/analytics/vitals", params),
    placeholderData: (previous) => previous,
    enabled,
  });

export const Rating = ({ metric }: { metric: Metric }) => (
  <Status value={RATING[metric.rating].status}>
    {RATING[metric.rating].label}
  </Status>
);

export default function Speed() {
  const { values, set } = useListState();
  const { data, isError, error, refetch } = useVitals({
    days: values.days,
    device: values.device,
  });
  if (isError) {
    return (
      <LoadError message={errorMessage(error)} onRetry={() => refetch()} />
    );
  }
  if (!data) return <PageSkeleton />;
  const visits = Math.max(
    0,
    ...Object.values(data.all).map((metric) => metric?.visits || 0),
  );
  return (
    <>
      <PageHeader
        title="Speed"
        description="How fast your store opened for real visitors. Three out of four visits were at least this fast."
      />
      <Card flush>
        <Toolbar>
          <Filter
            label="Last 28 days"
            options={[
              { value: "7", label: "Last 7 days" },
              { value: "90", label: "Last 90 days" },
            ]}
            value={values.days || ""}
            onChange={(days) => set({ days })}
          />
          <Filter
            label="All devices"
            options={[
              { value: "mobile", label: "Phones and tablets" },
              { value: "desktop", label: "Computers" },
            ]}
            value={values.device || ""}
            onChange={(device) => set({ device })}
          />
          <span className="text-ink-2">{plural(visits, "visit")} measured</span>
        </Toolbar>
        {visits ? (
          <dl className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-5">
            {METRICS.map(({ key, label, goal, format }) => {
              const metric = data.all[key];
              return (
                <div key={key} className="bg-surface px-5 py-4">
                  <dt className="text-ink-2">{label}</dt>
                  <dd>
                    <span className="block text-[28px] leading-10 font-medium tabular-nums">
                      {metric ? format(metric.value) : "–"}
                    </span>
                    {metric && <Rating metric={metric} />}
                    <span className="mt-1 block text-sm text-muted">
                      Aim for {goal}
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>
        ) : (
          <Empty title="No visits measured yet">
            Numbers appear once people visit your published store. Nothing about
            who they are is kept.
          </Empty>
        )}
      </Card>
      {data.pages.length > 0 && (
        <Card flush className="mt-5" title="By kind of page">
          {/* Focusable, so the keyboard can scroll it on a phone */}
          <div
            role="region"
            aria-label="Speed by kind of page"
            tabIndex={0}
            className="overflow-x-auto"
          >
            <table className="w-full text-left">
              <thead>
                <tr className="border-y border-line text-sm text-muted">
                  <th scope="col" className="py-2 pr-3 pl-5 font-normal">
                    Page
                  </th>
                  {METRICS.slice(0, 3).map(({ key, label }) => (
                    <th
                      key={key}
                      scope="col"
                      className="px-3 py-2 font-normal whitespace-nowrap"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.pages.map((row) => (
                  <tr
                    key={row.page}
                    className="border-b border-line last:border-0"
                  >
                    <th scope="row" className="py-3 pr-3 pl-5 font-medium">
                      {PAGES[row.page]}
                    </th>
                    {METRICS.slice(0, 3).map(({ key, format }) => {
                      const metric = row.metrics[key];
                      return (
                        <td
                          key={key}
                          className="px-3 py-3 whitespace-nowrap tabular-nums"
                        >
                          {metric ? (
                            <span className="flex items-center gap-2">
                              {format(metric.value)}
                              <Rating metric={metric} />
                            </span>
                          ) : (
                            "–"
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
