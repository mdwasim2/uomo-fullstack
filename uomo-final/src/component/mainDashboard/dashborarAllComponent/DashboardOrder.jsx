"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getMyOrdersApi } from "@/api/apiInstans";
import EmptyState from "@/component/common/EmptyState";
import OrderRow from "../OrderRow";
import PageTitle from "../PageTitle";

const PAGE_SIZE = 10;

const DashboardOrder = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["my-orders", page, PAGE_SIZE],
    queryFn: () => getMyOrdersApi({ page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const pageCount = Math.ceil((data?.total || 0) / PAGE_SIZE);

  return (
    <>
      <PageTitle title="Orders" />
      {isLoading && <div className="h-[400px]" />}
      {isError && (
        <EmptyState
          title="Your orders could not be loaded"
          action="Try again"
          onAction={() => refetch()}
        />
      )}
      {data?.total === 0 && (
        <EmptyState
          title="No orders yet"
          text="Everything you order will be listed here."
          to="/shop"
          action="Shop all"
        />
      )}
      {data?.total > 0 && (
        <div className="border-t border-footer">
          {data.items.map((order) => (
            <OrderRow key={order._id} order={order} />
          ))}
        </div>
      )}
      {pageCount > 1 && (
        <nav
          aria-label="Order pages"
          className="flex items-center justify-between pt-6 texts_14_regular text-second"
        >
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="btn btn-outline min-h-10 px-5"
          >
            Newer
          </button>
          Page {page} of {pageCount}
          <button
            type="button"
            disabled={page >= pageCount}
            onClick={() => setPage(page + 1)}
            className="btn btn-outline min-h-10 px-5"
          >
            Older
          </button>
        </nav>
      )}
    </>
  );
};

export default DashboardOrder;
