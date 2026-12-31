import { formatDateTime } from "@/lib/date";
import { statusLabel } from "@/lib/orders";

const STEPS = ["pending", "processing", "shipped", "delivered"];

/** How far an order is, its parcel details and what happened to it. */
const OrderProgress = ({ order }) => {
  const current = STEPS.indexOf(
    order.status === "paid" ? "pending" : order.status,
  );

  return (
    <div className="text-head">
      {current < 0 ? (
        <p className="texts_18_medium">{statusLabel(order.status)}</p>
      ) : (
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((step, index) => (
            <li
              key={step}
              aria-current={index === current ? "step" : undefined}
              className={`border-t-4 pt-2 texts_14_medium leading-5! ${index <= current ? "border-head" : "border-footer text-second"}`}
            >
              {statusLabel(step)}
              {index < current && <span className="sr-only">, done</span>}
            </li>
          ))}
        </ol>
      )}

      {(order.courier || order.trackingNumber || order.trackingUrl) && (
        <p className="pt-6 texts_16_regular">
          {[order.courier, order.trackingNumber].filter(Boolean).join(", ")}{" "}
          {order.trackingUrl && (
            <a
              href={order.trackingUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 hover:text-red"
            >
              Follow the parcel
            </a>
          )}
        </p>
      )}

      {order.timeline?.length > 0 && (
        <ol className="space-y-1 pt-6 texts_14_regular">
          {[...order.timeline].reverse().map((entry, index) => (
            <li key={index} className="flex flex-wrap gap-x-4">
              <time
                dateTime={entry.createdAt}
                className="w-36 shrink-0 text-second"
              >
                {formatDateTime(entry.createdAt)}
              </time>
              {entry.event}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

export default OrderProgress;
