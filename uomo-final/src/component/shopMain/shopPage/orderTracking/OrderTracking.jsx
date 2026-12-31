"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { trackOrderApi } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import Field from "@/component/common/Field";
import { formatDate } from "@/lib/date";
import { orderNumber, paymentLabel } from "@/lib/orders";
import OrderItems from "../OrderItems";
import OrderProgress from "../OrderProgress";
import PageShell from "../PageShell";
import Totals from "../Totals";

const Result = ({ order }) => {
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return (
    <section
      aria-label="Your order"
      className="border border-footer p-6 lg:p-8"
    >
      <div className="flex flex-wrap justify-between gap-x-6 pb-6">
        <h2 className="texts_18_medium text-head">
          Order {orderNumber(order)}
        </h2>
        <p className="texts_14_regular text-second">
          {formatDate(order.createdAt)} · {paymentLabel(order.paymentStatus)}
        </p>
      </div>
      <OrderProgress order={order} />
      <div className="pt-8">
        <OrderItems items={order.items} />
        <div className="pt-4">
          <Totals
            subtotal={subtotal}
            discount={Math.max(
              0,
              subtotal + order.deliveryCharge - order.total,
            )}
            deliveryCharge={order.deliveryCharge}
            total={order.total}
          />
        </div>
      </div>
    </section>
  );
};

const OrderTracking = () => {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const mutation = useMutation({ mutationFn: trackOrderApi });

  return (
    <PageShell title="Track an order">
      <div className="grid gap-10 lg:grid-cols-[400px_1fr] lg:gap-16">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            mutation.mutate({ orderId: orderId.trim(), email: email.trim() });
          }}
          className="space-y-5"
        >
          <p className="texts_16_regular text-second">
            The order number is on your confirmation and in your account.
          </p>
          <Field
            label="Order number"
            required
            autoComplete="off"
            value={orderId}
            onChange={(event) => setOrderId(event.target.value)}
          />
          <Field
            label="Email used for the order"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button
            type="submit"
            disabled={mutation.isPending || !orderId.trim() || !email.trim()}
            className="btn w-full"
          >
            Track order
          </button>
          <p role="alert" className="texts_14_regular text-red">
            {mutation.isError &&
              errorMessage(
                mutation.error,
                "That order could not be looked up. Please try again.",
              )}
          </p>
        </form>
        {mutation.data && <Result order={mutation.data} />}
      </div>
    </PageShell>
  );
};

export default OrderTracking;
