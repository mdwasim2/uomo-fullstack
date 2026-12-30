"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { trackOrderApi } from "@/api/apiInstans";
import { formatBDT } from "@/lib/money";

const inputClass =
  "w-full border border-footer px-4.25 pt-4.25 pb-3.5 text-[14px] text-head placeholder:text-second outline-none focus:border-head transition-colors leading-6";

const steps = ["pending", "paid", "shipped", "delivered"];
const stepLabels = {
  pending: "Order placed",
  paid: "Payment received",
  shipped: "Shipped",
  delivered: "Delivered",
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-US", { dateStyle: "long" });

const TrackingResult = ({ order }) => {
  const current = steps.indexOf(order.status);
  // Cash on delivery orders ship before they are paid
  const isReached = (step, index) =>
    step === "paid" ? order.paymentStatus === "paid" || order.status === "paid" : index <= current;

  return (
    <section
      aria-label="Order status"
      className="mt-10 w-full max-w-[720px] border border-footer p-6"
    >
      <div className="flex flex-wrap justify-between gap-3 pb-6">
        <h2 className="texts_18_medium text-head">
          Order #{order.id.slice(-8).toUpperCase()}
        </h2>
        <p className="texts_14_regular text-second">
          Placed {formatDate(order.createdAt)}
        </p>
      </div>
      {order.status === "cancelled" ? (
        <p className="pb-6 texts_16_medium text-red">
          This order was cancelled.
        </p>
      ) : (
        <ol className="grid gap-3 pb-8 sm:grid-cols-4">
          {steps.map((step, index) => {
            const reached = isReached(step, index);
            return (
              <li
                key={step}
                className={`border-t-4 pt-3 texts_14_medium ${reached ? "border-head text-head" : "border-footer text-second"}`}
              >
                {stepLabels[step]}
                <span className="sr-only">
                  {reached ? " (done)" : " (not yet)"}
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <ul className="divide-y divide-footer border-y border-footer">
        {order.items.map((item, index) => (
          <li
            key={index}
            className="flex justify-between gap-4 py-3 texts_14_regular text-head"
          >
            <span>
              {item.name} × {item.quantity}
              {[item.color, item.size].filter(Boolean).length > 0 &&
                ` (${[item.color, item.size].filter(Boolean).join(", ")})`}
            </span>
            <span>{formatBDT(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between pt-4 texts_16_medium text-head">
        <span>Total</span>
        <span>{formatBDT(order.total)}</span>
      </p>
    </section>
  );
};

const OrderTracking = () => {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const mutation = useMutation({ mutationFn: trackOrderApi });

  const handleSubmit = (event) => {
    event.preventDefault();
    mutation.mutate({ orderId, email });
  };

  return (
    <div className="flex flex-col items-center">
      <p className="mb-5 max-w-125 text-center text-[14px] leading-6 text-second">
        Enter your order ID and the billing email you used at checkout. The
        order ID is shown on your order confirmation and in My Account.
      </p>
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-125 flex-col gap-4"
      >
        <input
          required
          value={orderId}
          onChange={(event) => setOrderId(event.target.value)}
          aria-label="Order ID"
          placeholder="Order ID"
          className={inputClass}
        />
        <input
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-label="Billing email"
          placeholder="Billing email"
          className={inputClass}
        />
        <button
          type="submit"
          disabled={mutation.isPending}
          className="mt-1 w-full cursor-pointer bg-head pt-5.5 pb-3.5 text-[14px] font-medium leading-6 text-white transition-all hover:bg-[#DB4444] disabled:opacity-50"
        >
          {mutation.isPending ? "TRACKING..." : "TRACK"}
        </button>
        <p role="alert" className="texts_14_regular text-red">
          {mutation.isError &&
            (mutation.error?.response?.data?.message ||
              "Could not look up that order. Please try again.")}
        </p>
      </form>
      {mutation.isSuccess && <TrackingResult order={mutation.data} />}
    </div>
  );
};

export default OrderTracking;
