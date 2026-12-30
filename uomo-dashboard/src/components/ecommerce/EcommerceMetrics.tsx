import { BoxIconLine, DollarLineIcon, GroupIcon } from "../../icons";

type EcommerceMetricsProps = {
  totalCustomers: number;
  totalOrders: number;
  monthlySales: number;
  isLoading?: boolean;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function EcommerceMetrics({
  totalCustomers,
  totalOrders,
  monthlySales,
  isLoading = false,
}: EcommerceMetricsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
      {/* <!-- Metric Item Start --> */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 shadow text-white">
          <GroupIcon className="size-6 text-white" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-xs uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
              Customers
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {isLoading ? "..." : totalCustomers.toLocaleString("en-BD")}
            </h4>
          </div>
          <span className="rounded-full bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
            Live
          </span>
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-blue-600 to-blue-500" />
        </div>
      </div>
      {/* <!-- Metric Item End --> */}

      {/* <!-- Metric Item Start --> */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-500 text-white shadow">
          <BoxIconLine className="size-6 text-white" />
        </div>
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-xs uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
              Orders
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {isLoading ? "..." : totalOrders.toLocaleString("en-BD")}
            </h4>
          </div>
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
            Live
          </span>
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
          <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500" />
        </div>
      </div>
      {/* <!-- Metric Item End --> */}

      {/* <!-- Metric Item Start --> */}
      <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-white/[0.03] md:p-6 sm:col-span-2 lg:col-span-1">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow">
          <DollarLineIcon className="size-6 text-white" />
        </div>
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-xs uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
              Monthly Sales
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {isLoading ? "..." : formatCurrency(monthlySales)}
            </h4>
          </div>
          <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
            Current month
          </span>
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
          <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500" />
        </div>
      </div>
      {/* <!-- Metric Item End --> */}
    </div>
  );
}
