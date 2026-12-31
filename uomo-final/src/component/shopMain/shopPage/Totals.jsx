import { formatBDT } from "@/lib/money";

const Row = ({ label, children }) => (
  <div className="flex justify-between gap-4 py-2">
    <dt>{label}</dt>
    <dd className="text-right tabular-nums">{children}</dd>
  </div>
);

/** Subtotal to total, for the cart, the checkout and placed orders. */
const Totals = ({
  subtotal,
  discount,
  couponCode,
  deliveryCharge,
  deliveryLabel,
  isDeliveryKnown = true,
  refundedAmount,
  total,
}) => (
  <dl className="texts_16_regular text-head">
    <Row label="Subtotal">{formatBDT(subtotal)}</Row>
    {discount > 0 && (
      <Row label={couponCode ? `Discount (${couponCode})` : "Discount"}>
        −{formatBDT(discount)}
      </Row>
    )}
    <Row
      label={
        deliveryLabel && isDeliveryKnown
          ? `Delivery, ${deliveryLabel}`
          : "Delivery"
      }
    >
      {!isDeliveryKnown
        ? "Depends on your district"
        : deliveryCharge > 0
          ? formatBDT(deliveryCharge)
          : "Free"}
    </Row>
    <div className="mt-2 flex justify-between gap-4 border-t border-head pt-4 texts_18_medium">
      <dt>{isDeliveryKnown ? "Total" : "Total before delivery"}</dt>
      <dd className="tabular-nums">{formatBDT(total)}</dd>
    </div>
    {refundedAmount > 0 && (
      <Row label="Refunded">{formatBDT(refundedAmount)}</Row>
    )}
  </dl>
);

export default Totals;
