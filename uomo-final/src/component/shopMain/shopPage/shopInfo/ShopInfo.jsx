"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Link } from "react-router-dom";
import { getOrderApi, startOnlinePaymentApi } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import EmptyState from "@/component/common/EmptyState";
import useHydrated from "@/coustomHook/useHydrated";
import { addressLines } from "@/lib/address";
import { formatDate } from "@/lib/date";
import { readLastOrder } from "@/lib/lastOrder";
import { orderNumber } from "@/lib/orders";
import { useSettings } from "@/lib/settingsContext";
import useAuthStore, { selectIsLoggedIn } from "@/store/authSlice";
import OrderItems from "../OrderItems";
import PageShell from "../PageShell";
import Totals from "../Totals";

const PAYMENT_NOTES = {
  success: "Your payment went through.",
  pending: "Your payment is being checked. We will confirm it shortly.",
  failed: "The payment did not go through, but your order is saved.",
  cancelled: "You left the payment page, but your order is saved.",
};

const Confirmation = () => {
  const { checkout, delivery } = useSettings();
  const isLoggedIn = useAuthStore(selectIsLoggedIn);
  const payment = useSearchParams().get("payment");
  const [placed] = useState(readLastOrder);

  // The payment status may have changed since the order was placed
  const { data: latest } = useQuery({
    queryKey: ["order", placed?._id],
    queryFn: () => getOrderApi(placed._id),
    enabled: Boolean(placed && payment && isLoggedIn),
    retry: false,
  });
  const order = latest || placed;

  const pay = useMutation({
    mutationFn: () =>
      startOnlinePaymentApi({
        orderId: order._id,
        phone: order.billingAddress?.phone,
      }),
    onSuccess: ({ gatewayUrl }) => window.location.assign(gatewayUrl),
  });

  if (!order) {
    return (
      <EmptyState
        title={PAYMENT_NOTES[payment] || "No recent order here"}
        text="Look up an order with its number and your email address."
        to="/cart/order-tracking"
        action="Track an order"
      />
    );
  }

  const method = checkout.payments.find(
    ({ key }) => key === order.paymentMethod,
  );
  const needsPayment =
    order.paymentMethod === "sslcommerz" &&
    order.paymentStatus !== "paid" &&
    !["success", "pending"].includes(payment);

  return (
    <div className="mx-auto max-w-[760px]">
      <p className="head_26_medium text-head">
        Thank you, {order.billingAddress?.firstName}
      </p>
      <p className="pt-2 texts_16_regular text-second">
        {PAYMENT_NOTES[payment] ||
          "We have your order and will call you if we need anything."}
      </p>
      {needsPayment && (
        <div className="pt-6">
          <button
            type="button"
            disabled={pay.isPending}
            onClick={() => pay.mutate()}
            className="btn"
          >
            Pay now
          </button>
          <p role="alert" className="pt-2 texts_14_regular text-red">
            {pay.isError &&
              errorMessage(
                pay.error,
                "Online payment is not available right now. Please try again later.",
              )}
          </p>
        </div>
      )}

      <dl className="my-8 grid grid-cols-2 gap-6 border border-footer p-6 texts_16_regular text-head sm:grid-cols-3">
        {[
          ["Order number", orderNumber(order)],
          ["Date", formatDate(order.createdAt)],
          ["Payment", method?.label || order.paymentMethod],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="texts_14_regular text-second">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      {method?.instructions && !needsPayment && payment === null && (
        <p className="whitespace-pre-line pb-8 texts_16_regular text-head">
          {method.instructions}
        </p>
      )}

      <OrderItems items={order.items} />
      <div className="py-6">
        <Totals
          {...order}
          deliveryLabel={
            order.deliveryZone === "inside_dhaka"
              ? delivery.insideDhakaLabel
              : delivery.outsideDhakaLabel
          }
        />
      </div>
      <h2 className="pb-2 texts_18_medium text-head">Delivery to</h2>
      <address className="not-italic texts_16_regular text-head">
        {addressLines(order.shippingAddressDetails || order.billingAddress).map(
          (line) => (
            <span key={line} className="block">
              {line}
            </span>
          ),
        )}
      </address>

      <div className="flex flex-wrap gap-3 pt-10">
        <Link to="/shop" className="btn">
          Continue shopping
        </Link>
        <Link
          to={
            isLoggedIn
              ? `/dashboard/order/${order._id}`
              : "/cart/order-tracking"
          }
          className="btn btn-outline"
        >
          {isLoggedIn ? "View order" : "Track order"}
        </Link>
      </div>
    </div>
  );
};

const ShopInfo = () => {
  const isHydrated = useHydrated();
  return (
    <PageShell title="Order received" step={2}>
      {isHydrated ? <Confirmation /> : <div className="min-h-[600px]" />}
    </PageShell>
  );
};

export default ShopInfo;
