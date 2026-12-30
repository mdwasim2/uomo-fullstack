"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrdersApi } from "@/api/apiInstans";
import useAuthStore from "@/store/authSlice";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
};

const statusLabel = (status) => {
  const text = String(status || "pending");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const DashboardOrder = () => {
  const [hovered, setHovered] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      if (!accessToken) {
        setOrders([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const result = await getMyOrdersApi({
          page: 1,
          limit: 100,
          sort: "-createdAt",
        });

        if (cancelled) return;

        setOrders(Array.isArray(result?.items) ? result.items : []);
      } catch (loadError) {
        if (cancelled) return;
        setOrders([]);
        setError(loadError?.message || "Failed to load your orders");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const normalizedOrders = useMemo(() => {
    return orders.map((order) => {
      const itemList = Array.isArray(order?.items) ? order.items : [];
      const itemCount = itemList.reduce(
        (acc, item) => acc + Number(item?.quantity || 0),
        0,
      );

      const detailLines = itemList.map((item, index) => {
        const name = item?.product?.name || item?.productName || "Product";
        const qty = Number(item?.quantity || 0);
        const size = item?.size ? `, Size: ${item.size}` : "";
        const color = item?.color ? `, Color: ${item.color}` : "";
        return {
          id: `${order?._id || "order"}-${index}`,
          text: `${name} x${qty}${size}${color}`,
        };
      });

      return {
        id: `#${String(order?._id || "")
          .slice(-8)
          .toUpperCase()}`,
        date: formatDate(order?.createdAt),
        status: statusLabel(order?.status),
        total: formatCurrency(order?.total),
        itemCount,
        detailLines,
      };
    });
  }, [orders]);

  return (
    <section className="mt-6 sm:mt-10 lg:mt-25">
      {!accessToken ? (
        <div className="border border-[#E4E4E4] bg-white p-5 text-sm text-[#767676]">
          Please{" "}
          <Link to="/login-register" className="underline text-[#222222]">
            log in
          </Link>{" "}
          to see your order details.
        </div>
      ) : error ? (
        <div className="border border-[#E4E4E4] bg-white p-5 text-sm text-[#c32929]">
          {error}
        </div>
      ) : isLoading ? (
        <div className="border border-[#E4E4E4] bg-white p-5 text-sm text-[#767676]">
          Loading your orders...
        </div>
      ) : normalizedOrders.length === 0 ? (
        <div className="border border-[#E4E4E4] bg-white p-5 text-sm text-[#767676]">
          You have no orders yet.
        </div>
      ) : (
        <>
          {/* ===== DESKTOP TABLE (md and above) ===== */}
          <div className="hidden md:block w-full overflow-x-auto border border-[#E4E4E4]">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-[#E4E4E4] table-head">
                  <th className="text-left px-4 lg:px-8 pt-4 pb-2.5 text-xs uppercase">
                    Order
                  </th>
                  <th className="text-left px-4 lg:px-8 pt-4 pb-2.5 text-xs uppercase">
                    Date
                  </th>
                  <th className="text-left px-4 lg:px-8 pt-4 pb-2.5 text-xs uppercase">
                    Status
                  </th>
                  <th className="text-left px-4 lg:px-8 pt-4 pb-2.5 text-xs uppercase">
                    Total
                  </th>
                  <th className="text-left px-4 lg:px-8 pt-4 pb-2.5 text-xs uppercase">
                    Items
                  </th>
                </tr>
              </thead>
              <tbody>
                {normalizedOrders.map((order, i) => (
                  <tr
                    key={order.id}
                    className={`border-b border-gray-200 transition-colors duration-150 ${hovered === i ? "bg-gray-50" : "bg-white"}`}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <td className="pt-6 md:pt-8 lg:pt-12 px-4 lg:px-8 pb-5 lg:pb-9.5 text-gray-800 font-medium">
                      {order.id}
                    </td>
                    <td className="pt-6 md:pt-8 lg:pt-12 px-4 lg:px-8 pb-5 lg:pb-9.5 text-gray-500 text-sm">
                      {order.date}
                    </td>
                    <td className="pt-6 md:pt-8 lg:pt-12 px-4 lg:px-8 pb-5 lg:pb-9.5 text-gray-500 text-sm">
                      {order.status}
                    </td>
                    <td className="pt-6 md:pt-8 lg:pt-12 px-4 lg:px-8 pb-5 lg:pb-9.5 text-gray-500 text-sm">
                      {order.total} for {order.itemCount} items
                    </td>
                    <td className="pt-6 md:pt-8 lg:pt-12 px-4 lg:px-8 pb-5 lg:pb-9.5 text-gray-500 text-sm max-w-[360px]">
                      <div className="space-y-1">
                        {order.detailLines.map((line) => (
                          <p
                            key={line.id}
                            className="truncate"
                            title={line.text}
                          >
                            {line.text}
                          </p>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ===== MOBILE CARDS (sm only) ===== */}
          <div className="block md:hidden space-y-3 px-4 sm:px-6">
            {normalizedOrders.map((order) => (
              <div
                key={order.id}
                className="border border-gray-200 p-4 bg-white"
              >
                <div className="flex justify-between items-center mb-2">
                  <p className="text-gray-800 font-semibold text-sm">
                    {order.id}
                  </p>
                  <span className="text-gray-500 text-xs">{order.status}</span>
                </div>
                <p className="text-gray-400 text-xs mb-1">{order.date}</p>
                <p className="text-gray-500 text-sm mb-2">
                  {order.total} for {order.itemCount} items
                </p>
                <div className="space-y-1">
                  {order.detailLines.map((line) => (
                    <p key={line.id} className="text-gray-500 text-xs">
                      {line.text}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default DashboardOrder;
