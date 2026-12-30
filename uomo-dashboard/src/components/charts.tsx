import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Link } from "react-router";
import { money, number } from "../lib/format";
import type { Report } from "../lib/types";
import { Button, Thumb } from "./ui";

const H = 280;
const shorten = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const PAD = { top: 16, right: 12, bottom: 28, left: 52 };

/** 0 and four round steps that reach past the largest value. */
const niceTicks = (max: number) => {
  if (max <= 0) return [0];
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10]
    .map((n) => n * power)
    .find((n) => n >= rough)!;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
};

const pointLabel = (
  value: string,
  interval: Report["interval"],
  long = false,
) =>
  new Date(
    `${value}${interval === "month" ? "-01" : ""}T00:00:00`,
  ).toLocaleDateString(
    "en-GB",
    interval === "month"
      ? { month: "short", year: "numeric" }
      : { weekday: long ? "short" : undefined, day: "numeric", month: "short" },
  );

export function RevenueChart({ report }: { report: Report }) {
  const { points, interval } = report;
  const [active, setActive] = useState<number | null>(null);
  const [isTable, setIsTable] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(800);
  const id = useId();

  // Drawn at its real width, so text keeps its size on every screen
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setW(Math.max(260, entry.contentRect.width)),
    );
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const ticks = niceTicks(Math.max(...points.map((point) => point.revenue)));
  const top = ticks[ticks.length - 1] || 1;
  const x = (index: number) =>
    PAD.left +
    (points.length > 1 ? index / (points.length - 1) : 0.5) *
      (W - PAD.left - PAD.right);
  const y = (value: number) =>
    H - PAD.bottom - (value / top) * (H - PAD.top - PAD.bottom);
  const line = points
    .map(
      (point, index) => `${index ? "L" : "M"}${x(index)},${y(point.revenue)}`,
    )
    .join("");
  const every = Math.ceil(points.length / Math.max(2, Math.floor(W / 100)));

  const track = (event: PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    const position = ((event.clientX - box.left) / box.width) * W;
    const ratio = (position - PAD.left) / (W - PAD.left - PAD.right);
    setActive(
      Math.min(
        points.length - 1,
        Math.max(0, Math.round(ratio * (points.length - 1))),
      ),
    );
  };
  const step = (event: KeyboardEvent) => {
    const change = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!change) return;
    event.preventDefault();
    setActive((current) =>
      Math.min(
        points.length - 1,
        Math.max(0, (current ?? points.length) + change),
      ),
    );
  };
  const point = active === null ? null : points[active];

  return (
    <div ref={box}>
      {isTable ? (
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full tabular-nums">
            <thead className="sticky top-0 bg-surface text-left text-sm text-muted">
              <tr>
                <th className="py-1 font-normal">
                  {interval === "month" ? "Month" : "Day"}
                </th>
                <th className="py-1 text-right font-normal">Orders</th>
                <th className="py-1 text-right font-normal">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {points.map((row) => (
                <tr key={row.date} className="border-t border-line">
                  <td className="py-1.5">
                    {pointLabel(row.date, interval, true)}
                  </td>
                  <td className="py-1.5 text-right">{row.orders}</td>
                  <td className="py-1.5 text-right">{money(row.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative">
          <svg
            ref={svg}
            viewBox={`0 0 ${W} ${H}`}
            height={H}
            className="block w-full touch-pan-y outline-offset-4"
            role="img"
            aria-labelledby={id}
            tabIndex={0}
            onPointerMove={track}
            onPointerLeave={() => setActive(null)}
            onKeyDown={step}
            onBlur={() => setActive(null)}
          >
            <title id={id}>
              {`Revenue per ${interval}. Use the arrow keys to read each value.`}
            </title>
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={W - PAD.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  className="stroke-line"
                />
                <text
                  x={PAD.left - 10}
                  y={y(tick) + 4}
                  textAnchor="end"
                  className="fill-muted text-[12px] tabular-nums"
                >
                  {top >= 10000 ? shorten.format(tick) : number(tick)}
                </text>
              </g>
            ))}
            {points.map(
              (row, index) =>
                index % every === 0 && (
                  <text
                    key={row.date}
                    x={x(index)}
                    y={H - 6}
                    textAnchor={index === 0 ? "start" : "middle"}
                    className="fill-muted text-[12px]"
                  >
                    {pointLabel(row.date, interval)}
                  </text>
                ),
            )}
            <path
              d={`${line}L${x(points.length - 1)},${y(0)}L${x(0)},${y(0)}Z`}
              className="fill-accent/10"
            />
            <path
              d={line}
              fill="none"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="stroke-accent"
            />
            {point && (
              <>
                <line
                  x1={x(active!)}
                  x2={x(active!)}
                  y1={PAD.top}
                  y2={y(0)}
                  className="stroke-line-strong"
                />
                <circle
                  cx={x(active!)}
                  cy={y(point.revenue)}
                  r={5}
                  strokeWidth={2}
                  className="fill-accent stroke-surface"
                />
              </>
            )}
          </svg>
          {point && (
            <div
              role="status"
              className="pointer-events-none absolute top-0 rounded-control border border-line bg-surface px-3 py-2 text-sm whitespace-nowrap shadow-md"
              style={{
                left: `${(x(active!) / W) * 100}%`,
                transform: `translateX(${active! > points.length / 2 ? "calc(-100% - 12px)" : "12px"})`,
              }}
            >
              <p className="text-muted">
                {pointLabel(point.date, interval, true)}
              </p>
              <p className="font-medium">{money(point.revenue)}</p>
              <p className="text-ink-2">
                {point.orders} {point.orders === 1 ? "order" : "orders"}
              </p>
            </div>
          )}
        </div>
      )}
      <Button
        small
        variant="quiet"
        className="mt-2 -ml-3"
        onClick={() => setIsTable(!isTable)}
      >
        {isTable ? "Show chart" : "Show as table"}
      </Button>
    </div>
  );
}

/** A ranked list with a thin bar behind each amount. */
export function BarList({
  rows,
  format = money,
}: {
  rows: {
    key: string;
    label: string;
    value: number;
    detail?: string;
    image?: string;
    to?: string;
  }[];
  format?: (value: number) => string;
}) {
  const top = Math.max(...rows.map((row) => row.value), 1);
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.key} className="flex items-center gap-3">
          {row.image !== undefined && <Thumb src={row.image} />}
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-3">
              {row.to ? (
                <Link
                  to={row.to}
                  className="truncate underline-offset-4 hover:underline"
                >
                  {row.label}
                </Link>
              ) : (
                <span className="truncate">{row.label}</span>
              )}
              <span className="tabular-nums">{format(row.value)}</span>
            </div>
            <div className="mt-1 flex items-center gap-3">
              <span className="h-1 flex-1 rounded-r bg-raised">
                <span
                  className="block h-1 rounded-r"
                  style={{
                    width: `${(row.value / top) * 100}%`,
                    backgroundColor: "var(--chart-rest)",
                  }}
                />
              </span>
              {row.detail && (
                <span className="text-sm text-muted tabular-nums">
                  {row.detail}
                </span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Stat({
  label,
  value,
  previous,
  current,
  period,
}: {
  label: string;
  value: string;
  current: number;
  previous: number;
  period: string;
}) {
  const change = previous
    ? Math.round(((current - previous) / previous) * 100)
    : null;
  return (
    <div className="rounded-card border border-line bg-surface px-5 py-4">
      <p className="text-ink-2">{label}</p>
      <p className="mt-1 text-[28px] leading-9 font-medium">{value}</p>
      <p className="mt-1 text-sm text-muted">
        {change === null ? (
          `Nothing in the ${period} before`
        ) : (
          <>
            <span className={change >= 0 ? "text-good" : "text-bad"}>
              {change >= 0 ? "+" : "−"}
              {number(Math.abs(change))}%
            </span>{" "}
            vs the {period} before
          </>
        )}
      </p>
    </div>
  );
}
