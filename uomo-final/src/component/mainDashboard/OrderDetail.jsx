"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  cancelOrderApi,
  getMyReturnsApi,
  getOrderApi,
  startOnlinePaymentApi,
} from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import Breadcrumbs from "@/component/common/Breadcrumbs";
import EmptyState from "@/component/common/EmptyState";
import Sheet from "@/component/common/Sheet";
import OrderItems from "@/component/shopMain/shopPage/OrderItems";
import OrderProgress from "@/component/shopMain/shopPage/OrderProgress";
import Totals from "@/component/shopMain/shopPage/Totals";
import { addressLines } from "@/lib/address";
import { formatDate } from "@/lib/date";
import { RETURN_STATUS, orderNumber, paymentLabel } from "@/lib/orders";
import { useSettings } from "@/lib/settingsContext";
import { toast } from "@/store/toast";
import PageTitle from "./PageTitle";
import ReturnRequest from "./ReturnRequest";

const DAY = 24 * 60 * 60 * 1000;

const OrderDetail = ({ id }) => {
  const { checkout, delivery } = useSettings();
  const queryClient = useQueryClient();
  const [openPanel, setOpenPanel] = useState(null);
  const [openedAt] = useState(() => Date.now());

  const {
    data: order,
    isLoading,
    error,
    refetch,
  } = useQuery({ queryKey: ["order", id], queryFn: () => getOrderApi(id) });
  const { data: returns = [] } = useQuery({
    queryKey: ["my-returns"],
    queryFn: getMyReturnsApi,
  });

  const cancel = useMutation({
    mutationFn: () => cancelOrderApi(id),
    onSuccess: () => {
      setOpenPanel(null);
      toast("Your order is cancelled");
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });
  const pay = useMutation({
    mutationFn: () =>
      startOnlinePaymentApi({
        orderId: id,
        phone: order.billingAddress?.phone,
      }),
    onSuccess: ({ gatewayUrl }) => window.location.assign(gatewayUrl),
    onError: (payError) =>
      toast(
        errorMessage(payError, "Online payment is not available right now."),
        "error",
      ),
  });

  if (isLoading) return <div className="h-[480px]" />;
  if (error) {
    return error.response?.status === 404 || error.response?.status === 400 ? (
      <EmptyState
        title="Order not found"
        to="/dashboard/order"
        action="All orders"
      />
    ) : (
      <EmptyState
        title="This order could not be loaded"
        action="Try again"
        onAction={() => refetch()}
      />
    );
  }

  const isUnpaid = ["pending", "failed"].includes(order.paymentStatus);
  const canCancel = order.status === "pending" && isUnpaid;
  const canPay =
    isUnpaid &&
    order.paymentMethod === "sslcommerz" &&
    !["cancelled", "returned"].includes(order.status);
  const orderReturns = returns.filter(
    (item) => String(item.order?._id || item.order) === id,
  );
  // The API has the final word on the return window
  const deliveredAt = new Date(
    order.timeline?.findLast(({ event }) => event === "Marked as delivered")
      ?.createdAt || order.updatedAt,
  ).getTime();
  const canReturn =
    checkout.returnsEnabled &&
    order.status === "delivered" &&
    openedAt - deliveredAt < checkout.returnWindowDays * DAY &&
    !orderReturns.some((item) => item.status !== "rejected");
  const method = checkout.payments.find(
    ({ key }) => key === order.paymentMethod,
  );

  return (
    <>
      <div className="pb-4">
        <Breadcrumbs
          items={[["Orders", "/dashboard/order"], [orderNumber(order)]]}
        />
      </div>
      <PageTitle
        title={`Order ${orderNumber(order)}`}
        text={`${formatDate(order.createdAt)} · ${method?.label || order.paymentMethod} · ${paymentLabel(order.paymentStatus)}`}
      />
      <OrderProgress order={order} />

      {(canPay || canCancel || canReturn) && (
        <div className="flex flex-wrap gap-3 pt-6">
          {canPay && (
            <button
              type="button"
              disabled={pay.isPending}
              onClick={() => pay.mutate()}
              className="btn"
            >
              Pay now
            </button>
          )}
          {canReturn && (
            <button
              type="button"
              onClick={() => setOpenPanel("return")}
              className="btn btn-outline"
            >
              Return items
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setOpenPanel("cancel")}
              className="btn btn-outline"
            >
              Cancel order
            </button>
          )}
        </div>
      )}

      {orderReturns.map((item) => (
        <div
          key={item._id}
          className="mt-6 border-l-2 border-head pl-4 texts_16_regular text-head"
        >
          <p className="font-medium">
            Return: {RETURN_STATUS[item.status] || item.status}
          </p>
          {item.response && <p>{item.response}</p>}
        </div>
      ))}

      <div className="pt-8">
        <OrderItems items={order.items} />
        <div className="grid gap-10 pt-6 md:grid-cols-2">
          <div>
            <h2 className="pb-2 texts_18_medium text-head">Delivery to</h2>
            <address className="not-italic texts_16_regular text-head">
              {addressLines(
                order.shippingAddressDetails || order.billingAddress,
              ).map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          </div>
          <Totals
            {...order}
            deliveryLabel={
              order.deliveryZone === "inside_dhaka"
                ? delivery.insideDhakaLabel
                : delivery.outsideDhakaLabel
            }
          />
        </div>
      </div>

      <Sheet
        open={openPanel === "cancel"}
        onClose={() => setOpenPanel(null)}
        title="Cancel this order?"
        side="center"
        footer={
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setOpenPanel(null)}
              className="btn btn-outline"
            >
              Keep it
            </button>
            <button
              type="button"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate()}
              className="btn"
            >
              Cancel order
            </button>
          </div>
        }
      >
        <div className="p-6 texts_16_regular text-head">
          <p>This cannot be undone. You can place a new order at any time.</p>
          {cancel.isError && (
            <p role="alert" className="pt-3 text-red">
              {errorMessage(cancel.error, "The order could not be cancelled.")}
            </p>
          )}
        </div>
      </Sheet>
      <ReturnRequest
        order={order}
        open={openPanel === "return"}
        onClose={() => setOpenPanel(null)}
      />
    </>
  );
};

export default OrderDetail;
