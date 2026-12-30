import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import { ordersApi } from "../../utils/apiClient";
import { getAuthUser } from "../../utils/auth";

type OrderItem = {
  quantity?: number;
  price?: number;
  product?: {
    name?: string;
  } | null;
};

type Order = {
  _id: string;
  total?: number;
  status?: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  createdAt?: string;
  shippingAddress?: string;
  user?: {
    name?: string;
    email?: string;
  } | null;
  items?: OrderItem[];
};

const statusMap: Record<string, "success" | "warning" | "error" | "light"> = {
  delivered: "success",
  paid: "success",
  shipped: "warning",
  pending: "warning",
  cancelled: "error",
};

const formatStatus = (status?: string) => {
  const value = String(status || "pending");
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const formatCurrency = (value?: number) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const formatDateTime = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function RecentOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [userRole, setUserRole] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());

  const formatTimeAgo = (value?: string) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    const diffMs = Math.max(0, nowMs - date.getTime());
    const totalMinutes = Math.floor(diffMs / 60000);
    const totalHours = Math.floor(diffMs / 3600000);
    const totalDays = Math.floor(diffMs / 86400000);

    if (totalMinutes < 1) return "Just now";
    if (totalMinutes < 60)
      return `${totalMinutes} min${totalMinutes === 1 ? "" : "s"} ago`;
    if (totalHours < 24)
      return `${totalHours} hr${totalHours === 1 ? "" : "s"} ago`;
    return `${totalDays} day${totalDays === 1 ? "" : "s"} ago`;
  };

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      setError("");

      const result = (await ordersApi.getAll({
        page: 1,
        limit: 8,
        sort: "-createdAt",
      })) as { items?: Order[] };

      setOrders(Array.isArray(result?.items) ? result.items : []);
    } catch (loadError: any) {
      setError(loadError?.message || "Failed to load recent orders");
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const user = await getAuthUser();
      const role = user?.role || "";
      setUserRole(role);

      if (role === "admin") {
        await loadOrders();
      } else {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-4 pt-4 shadow-sm dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
      <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
            Commerce
          </p>
          <h3 className="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
            Recent Orders
          </h3>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Latest {orders.length} orders with real-time age
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadOrders}
            disabled={isLoading || userRole !== "admin"}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-theme-sm font-medium text-gray-700 shadow-theme-xs transition-colors hover:bg-gray-50 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
          >
            {isLoading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </div>

      {userRole !== "admin" ? (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
          Order details are visible for admin users only.
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="max-w-full overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-800/80">
        <Table>
          {/* Table Header */}
          <TableHeader className="border-y border-gray-100 bg-gray-50/80 dark:border-gray-800 dark:bg-white/[0.02]">
            <TableRow>
              <TableCell
                isHeader
                className="py-3 font-medium uppercase tracking-[0.08em] text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Order Details
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium uppercase tracking-[0.08em] text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Customer
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium uppercase tracking-[0.08em] text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Address / Time
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium uppercase tracking-[0.08em] text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Total / Status
              </TableCell>
            </TableRow>
          </TableHeader>

          {/* Table Body */}

          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {userRole === "admin" && isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-5 text-center text-theme-sm text-gray-500"
                >
                  Loading recent orders...
                </TableCell>
              </TableRow>
            ) : userRole === "admin" && !isLoading && orders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-4 text-center text-theme-sm text-gray-500"
                >
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => {
                const itemCount = Array.isArray(order.items)
                  ? order.items.reduce(
                      (acc, item) => acc + Number(item?.quantity || 0),
                      0,
                    )
                  : 0;
                const topProducts = (order.items || [])
                  .slice(0, 2)
                  .map((item) => item?.product?.name)
                  .filter(Boolean)
                  .join(", ");

                return (
                  <TableRow
                    key={order._id}
                    className="hover:bg-gray-50/70 dark:hover:bg-white/[0.02]"
                  >
                    <TableCell className="py-3">
                      <div>
                        <p className="font-semibold text-gray-800 text-theme-sm dark:text-white/90">
                          #{order._id?.slice(-8).toUpperCase()}
                        </p>
                        <span className="text-gray-500 text-theme-xs dark:text-gray-400">
                          {itemCount} item{itemCount === 1 ? "" : "s"}
                          {topProducts ? ` - ${topProducts}` : ""}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {(order.user?.name || "Guest")
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                        <div>
                          <p className="text-gray-700 dark:text-gray-200">
                            {order.user?.name || "Guest"}
                          </p>
                          <p className="text-theme-xs">
                            {order.user?.email || "-"}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                      <p
                        className="max-w-[280px] truncate"
                        title={order.shippingAddress || ""}
                      >
                        {order.shippingAddress || "-"}
                      </p>
                      <p className="text-theme-xs mt-1">
                        {formatDateTime(order.createdAt)}
                      </p>
                      <p className="mt-1 inline-flex rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300">
                        {formatTimeAgo(order.createdAt)}
                      </p>
                    </TableCell>
                    <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                      <p className="mb-1 font-semibold text-gray-800 dark:text-white/90">
                        {formatCurrency(order.total)}
                      </p>
                      <Badge
                        size="sm"
                        color={
                          statusMap[String(order.status || "pending")] ||
                          "light"
                        }
                      >
                        {formatStatus(order.status)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
