import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { ordersApi } from "../../utils/apiClient";
import { getAuthUser } from "../../utils/auth";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";
type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

type Order = {
  _id: string;
  total?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: string;
  shippingAddress?: string;
  createdAt?: string;
  user?: {
    name?: string;
    email?: string;
  } | null;
  guestCustomer?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  } | null;
  items?: {
    quantity?: number;
    color?: string;
    size?: string;
    sku?: string;
    productName?: string;
    product?: { name?: string } | null;
  }[];
};

const orderStatusOptions: OrderStatus[] = [
  "pending",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
];

const paymentStatusOptions: PaymentStatus[] = [
  "pending",
  "paid",
  "failed",
  "refunded",
];

const formatCurrency = (value?: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (value?: string) => {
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

const labelCase = (value?: string) => {
  const text = String(value || "");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export default function OrdersManagePage() {
  const [userRole, setUserRole] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingById, setIsSavingById] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      setError("");
      const result = (await ordersApi.getAll({
        page: 1,
        limit: 200,
        sort: "-createdAt",
      })) as { items?: Order[] };
      setOrders(Array.isArray(result?.items) ? result.items : []);
    } catch (loadError: any) {
      setError(loadError?.message || "Failed to load orders");
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const current = await getAuthUser();
        const role = current?.role || "";
        setUserRole(role);
        if (role === "admin") {
          await loadOrders();
        } else {
          setIsLoading(false);
        }
      } catch {
        setUserRole("");
        setIsLoading(false);
      }
    };

    init();
  }, []);

  const updateOrderField = async (
    orderId: string,
    payload: Partial<Pick<Order, "status" | "paymentStatus">>,
  ) => {
    try {
      setError("");
      setMessage("");
      setIsSavingById((prev) => ({ ...prev, [orderId]: true }));

      const updated = (await ordersApi.update(orderId, payload)) as Order;

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? {
                ...order,
                status: updated?.status || order.status,
                paymentStatus: updated?.paymentStatus || order.paymentStatus,
              }
            : order,
        ),
      );

      setMessage("Order updated successfully");
    } catch (updateError: any) {
      setError(updateError?.message || "Failed to update order");
    } finally {
      setIsSavingById((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  if (userRole !== "admin") {
    return (
      <div>
        <PageMeta
          title="Orders Manage | Uomo Dashboard"
          description="Admin-only order and payment management"
        />
        <PageBreadcrumb pageTitle="Orders Manage" />
        <div className="p-4 bg-yellow-100 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">
            Access denied. Order management is only available to admin users.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageMeta
        title="Orders Manage | Uomo Dashboard"
        description="Manage order status and payment status"
      />
      <PageBreadcrumb pageTitle="Orders Manage" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 text-green-800 p-3">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 text-red-800 p-3">{error}</div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Orders</h3>
            <button
              onClick={loadOrders}
              disabled={isLoading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-60"
            >
              {isLoading ? "Loading..." : "Refresh"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 text-left">
                <TableRow>
                  <TableCell isHeader className="px-4 py-2">
                    Order
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Customer
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Items
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Address
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Total
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Payment
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Order Status
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Payment Status
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="px-4 py-4 text-gray-500">
                      Loading orders...
                    </TableCell>
                  </TableRow>
                ) : orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="px-4 py-4 text-gray-500">
                      No orders found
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

                    return (
                      <TableRow key={order._id}>
                        <TableCell className="px-4 py-2">
                          <p className="font-medium">
                            #{order._id?.slice(-8).toUpperCase()}
                          </p>
                          <p className="text-xs text-gray-500">
                            {itemCount} item{itemCount === 1 ? "" : "s"} •{" "}
                            {formatDate(order.createdAt)}
                          </p>
                        </TableCell>
                        <TableCell className="px-4 py-2">
                          <p>
                            {order.user?.name ||
                              [
                                order.guestCustomer?.firstName,
                                order.guestCustomer?.lastName,
                              ]
                                .filter(Boolean)
                                .join(" ") ||
                              "Guest"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.user?.email ||
                              order.guestCustomer?.email ||
                              "-"}
                          </p>
                        </TableCell>
                        <TableCell className="px-4 py-2 min-w-[300px]">
                          {(order.items || []).length === 0 ? (
                            <p className="text-xs text-gray-500">No items</p>
                          ) : (
                            <div className="space-y-1">
                              {(order.items || []).map((item, index) => {
                                const itemName =
                                  item?.product?.name ||
                                  item?.productName ||
                                  "Product";

                                return (
                                  <p
                                    key={`${order._id}-item-${index}`}
                                    className="text-xs text-gray-700"
                                  >
                                    {itemName} x{Number(item?.quantity || 0)}
                                    {item?.size ? `, Size: ${item.size}` : ""}
                                    {item?.color
                                      ? `, Color: ${item.color}`
                                      : ""}
                                  </p>
                                );
                              })}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-2 max-w-[260px]">
                          <p
                            className="truncate"
                            title={order.shippingAddress || ""}
                          >
                            {order.shippingAddress || "-"}
                          </p>
                        </TableCell>
                        <TableCell className="px-4 py-2">
                          {formatCurrency(order.total)}
                        </TableCell>
                        <TableCell className="px-4 py-2">
                          {labelCase(order.paymentMethod || "cod")}
                        </TableCell>
                        <TableCell className="px-4 py-2">
                          <select
                            value={order.status || "pending"}
                            disabled={Boolean(isSavingById[order._id])}
                            onChange={(event) =>
                              updateOrderField(order._id, {
                                status: event.target.value as OrderStatus,
                              })
                            }
                            className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                          >
                            {orderStatusOptions.map((status) => (
                              <option key={status} value={status}>
                                {labelCase(status)}
                              </option>
                            ))}
                          </select>
                        </TableCell>
                        <TableCell className="px-4 py-2">
                          <select
                            value={order.paymentStatus || "pending"}
                            disabled={Boolean(isSavingById[order._id])}
                            onChange={(event) =>
                              updateOrderField(order._id, {
                                paymentStatus: event.target
                                  .value as PaymentStatus,
                              })
                            }
                            className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                          >
                            {paymentStatusOptions.map((status) => (
                              <option key={status} value={status}>
                                {labelCase(status)}
                              </option>
                            ))}
                          </select>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
