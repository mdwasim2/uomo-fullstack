"use client";

import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getMyOrdersApi } from "@/api/apiInstans";
import useAuthStore from "@/store/authSlice";
import OrderRow from "../OrderRow";
import PageTitle from "../PageTitle";

const DashboardAccount = () => {
  const user = useAuthStore((state) => state.user);
  const { data, isLoading } = useQuery({
    queryKey: ["my-orders", 1, 3],
    queryFn: () => getMyOrdersApi({ page: 1, limit: 3 }),
  });

  return (
    <>
      <PageTitle title={user.name} text={user.email || user.phone} />
      <section>
        <div className="flex items-baseline justify-between border-b border-head pb-3">
          <h2 className="texts_18_medium text-head">Latest orders</h2>
          {data?.total > 3 && (
            <Link
              to="/dashboard/order"
              className="texts_14_medium text-head underline underline-offset-4 hover:text-red"
            >
              See all {data.total}
            </Link>
          )}
        </div>
        {isLoading && <div className="h-[200px]" />}
        {data?.items.map((order) => (
          <OrderRow key={order._id} order={order} />
        ))}
        {data?.total === 0 && (
          <p className="py-8 texts_16_regular text-second">
            You have not ordered anything yet.{" "}
            <Link
              to="/shop"
              className="text-head underline underline-offset-4 hover:text-red"
            >
              Shop all
            </Link>
          </p>
        )}
      </section>
    </>
  );
};

export default DashboardAccount;
