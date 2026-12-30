import { useEffect, useMemo, useState } from "react";
import EcommerceMetrics from "../../components/ecommerce/EcommerceMetrics";
import MonthlySalesChart from "../../components/ecommerce/MonthlySalesChart";
import StatisticsChart from "../../components/ecommerce/StatisticsChart";
import MonthlyTarget from "../../components/ecommerce/MonthlyTarget";
import RecentOrders from "../../components/ecommerce/RecentOrders";
import PageMeta from "../../components/common/PageMeta";
import { ordersApi, usersApi } from "../../utils/apiClient";

type Order = {
  total?: number;
  createdAt?: string;
};

type User = {
  role?: string;
};

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadDashboardStats = async () => {
      try {
        setIsLoadingStats(true);

        const [orderResult, usersResult] = await Promise.allSettled([
          ordersApi.getAll({
            page: 1,
            limit: 5000,
            sort: "-createdAt",
          }) as Promise<{
            items?: Order[];
          }>,
          usersApi.getAll({
            page: 1,
            limit: 5000,
            sort: "-createdAt",
          }) as Promise<{
            items?: User[];
          }>,
        ]);

        if (cancelled) return;

        setOrders(
          orderResult.status === "fulfilled" &&
            Array.isArray(orderResult.value?.items)
            ? orderResult.value.items
            : [],
        );
        setUsers(
          usersResult.status === "fulfilled" &&
            Array.isArray(usersResult.value?.items)
            ? usersResult.value.items
            : [],
        );
      } catch {
        if (cancelled) return;
        setOrders([]);
        setUsers([]);
      } finally {
        if (!cancelled) setIsLoadingStats(false);
      }
    };

    loadDashboardStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const {
    totalOrders,
    totalCustomers,
    monthlySales,
    salesSeries,
    ordersSeries,
  } = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlySalesData = new Array<number>(12).fill(0);
    const monthlyOrdersData = new Array<number>(12).fill(0);

    orders.forEach((order) => {
      const created = new Date(order?.createdAt || "");
      if (Number.isNaN(created.getTime())) return;
      if (created.getFullYear() !== currentYear) return;

      const monthIndex = created.getMonth();
      monthlySalesData[monthIndex] += Number(order?.total || 0);
      monthlyOrdersData[monthIndex] += 1;
    });

    const currentMonthSales = monthlySalesData[currentMonth] || 0;

    const customerCount = users.filter((user) => user?.role === "user").length;

    return {
      totalOrders: orders.length,
      totalCustomers: customerCount || users.length,
      monthlySales: currentMonthSales,
      salesSeries: monthlySalesData.map((value) => Number(value.toFixed(2))),
      ordersSeries: monthlyOrdersData,
    };
  }, [orders, users]);

  return (
    <>
      <PageMeta
        title="React.js Ecommerce Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Ecommerce Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <div className="space-y-6 md:space-y-7">
        <section className="rounded-2xl border border-gray-200 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-5 py-6 text-white shadow-lg md:px-7 md:py-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                Dashboard Overview
              </p>
              <h2 className="mt-2 text-2xl font-semibold md:text-3xl">
                Performance Snapshot
              </h2>
              <p className="mt-2 text-sm text-white/75 md:text-base">
                Live overview of orders, customers, monthly sales, and business
                trends.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/70">
                  Orders
                </p>
                <p className="mt-1 text-lg font-semibold">
                  {isLoadingStats ? "..." : totalOrders.toLocaleString("en-BD")}
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/70">
                  Customers
                </p>
                <p className="mt-1 text-lg font-semibold">
                  {isLoadingStats
                    ? "..."
                    : totalCustomers.toLocaleString("en-BD")}
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur col-span-2 sm:col-span-1">
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/70">
                  This Month
                </p>
                <p className="mt-1 text-lg font-semibold">
                  {isLoadingStats
                    ? "..."
                    : new Intl.NumberFormat("en-BD", {
                        style: "currency",
                        currency: "BDT",
                        maximumFractionDigits: 0,
                      }).format(Number(monthlySales || 0))}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-12 gap-4 md:gap-6">
          <div className="col-span-12 space-y-6 xl:col-span-7">
            <EcommerceMetrics
              totalCustomers={totalCustomers}
              totalOrders={totalOrders}
              monthlySales={monthlySales}
              isLoading={isLoadingStats}
            />

            <MonthlySalesChart
              salesSeries={salesSeries}
              isLoading={isLoadingStats}
            />
          </div>

          <div className="col-span-12 xl:col-span-5">
            <MonthlyTarget />
          </div>

          <div className="col-span-12">
            <StatisticsChart
              salesSeries={salesSeries}
              ordersSeries={ordersSeries}
              isLoading={isLoadingStats}
            />
          </div>

          <div className="col-span-12">
            <RecentOrders />
          </div>
        </div>
      </div>
    </>
  );
}
