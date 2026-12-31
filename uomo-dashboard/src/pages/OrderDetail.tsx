import { useState } from "react";
import { Link, useParams } from "react-router";
import { Printer } from "lucide-react";
import { Dialog, useConfirm } from "../components/Dialog";
import {
  Button,
  Card,
  Input,
  LoadError,
  NumberInput,
  PageHeader,
  PageSkeleton,
  Status,
  Tag,
  Textarea,
  Thumb,
} from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import {
  customerName,
  dateTime,
  label,
  money,
  orderNumber,
  PAYMENT_METHODS,
} from "../lib/format";
import { useAction, useItem } from "../lib/hooks";
import type { Address, Order } from "../lib/types";

const REFRESH = [
  "/orders",
  "/payments",
  "/analytics",
  "/inventory",
  "/customers",
];
const NEXT_LABEL: Record<string, string> = {
  processing: "Start processing",
  shipped: "Mark as shipped",
  delivered: "Mark as delivered",
  returned: "Mark as returned",
};

export default function OrderDetail() {
  const { id } = useParams();
  const { can } = useAuth();
  const confirm = useConfirm();
  const {
    data: order,
    isError,
    error,
    refetch,
  } = useItem<Order>(`/orders/${id}`);
  const [dialog, setDialog] = useState<"ship" | "refund" | "address" | null>(
    null,
  );
  const update = useAction(
    (changes: Partial<Order>) => api.put<Order>(`/orders/${id}`, changes),
    { refresh: REFRESH, done: "Order saved", onDone: () => setDialog(null) },
  );

  if (isError)
    return (
      <LoadError message={errorMessage(error)} onRetry={() => refetch()} />
    );
  if (!order) return <PageSkeleton />;

  const canManage = can("orders.manage");
  const next = order.nextStatuses || [];
  const main = ["processing", "shipped", "delivered"].find((item) =>
    next.includes(item),
  );
  const setStatus = async (status: string) => {
    if (status === "shipped") return setDialog("ship");
    if (
      ["cancelled", "returned"].includes(status) &&
      !(await confirm({
        title:
          status === "cancelled" ? "Cancel this order?" : "Mark as returned?",
        body: `Its items go back into stock. The order cannot be reopened.`,
        confirm: status === "cancelled" ? "Cancel order" : "Mark as returned",
        danger: true,
      }))
    ) {
      return;
    }
    update.mutate({ status });
  };
  const subtotal =
    order.subtotal ||
    order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const isPaid = ["paid", "partially_refunded"].includes(order.paymentStatus);
  const refundable = order.total - (order.refundedAmount || 0);

  return (
    <div className="print:text-black">
      <title>{`Order ${orderNumber(order._id)} | Uomo admin`}</title>
      <PageHeader
        back={{ to: "/orders", label: "Orders" }}
        title={
          <>
            Order
            <span className="hangtag !h-8 !pr-3 !text-base">
              {orderNumber(order._id)}
            </span>
            <Status value={order.status} />
            <Status value={order.paymentStatus}>
              {`Payment ${label(order.paymentStatus).toLowerCase()}`}
            </Status>
          </>
        }
        description={`Placed ${dateTime(order.createdAt)}`}
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button icon={Printer} onClick={() => window.print()}>
              Print
            </Button>
            {canManage && next.includes("cancelled") && (
              <Button variant="danger" onClick={() => setStatus("cancelled")}>
                Cancel order
              </Button>
            )}
            {canManage && next.includes("returned") && (
              <Button onClick={() => setStatus("returned")}>
                Mark as returned
              </Button>
            )}
            {canManage && main && (
              <Button
                variant="primary"
                busy={update.isPending}
                onClick={() => setStatus(main)}
              >
                {NEXT_LABEL[main]}
              </Button>
            )}
          </div>
        }
      />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <Card title="Items" flush>
            <ul>
              {order.items.map((item) => (
                <li
                  key={item._id}
                  className="flex items-center gap-4 border-t border-line px-5 py-3"
                >
                  <Thumb
                    src={item.image || item.product?.images?.[0]}
                    size={56}
                  />
                  <div className="min-w-0 flex-1">
                    {item.product ? (
                      <Link
                        to={`/products/${item.product._id}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {item.productName || item.product.name}
                      </Link>
                    ) : (
                      item.productName || "Deleted product"
                    )}
                    <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
                      {[item.color, item.size].filter(Boolean).join(", ")}
                      {item.sku && <Tag>{item.sku}</Tag>}
                    </p>
                  </div>
                  <span className="text-ink-2 tabular-nums">
                    {item.quantity} × {money(item.price)}
                  </span>
                  <span className="w-24 text-right tabular-nums max-sm:hidden">
                    {money(item.quantity * item.price)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1 border-t border-line px-5 py-4 tabular-nums">
              <Row label="Subtotal" value={money(subtotal)} />
              {Boolean(order.discount) && (
                <Row
                  label={
                    order.couponCode
                      ? `Discount (${order.couponCode})`
                      : "Discount"
                  }
                  value={`−${money(order.discount)}`}
                />
              )}
              <Row
                label="Delivery"
                value={
                  order.deliveryCharge ? money(order.deliveryCharge) : "Free"
                }
              />
              <Row label="Total" value={money(order.total)} strong />
              {Boolean(order.refundedAmount) && (
                <Row
                  label="Refunded"
                  value={`−${money(order.refundedAmount)}`}
                />
              )}
            </dl>
          </Card>
          <Card
            title="Payment"
            description={
              PAYMENT_METHODS[order.paymentMethod] || order.paymentMethod
            }
            actions={
              canManage && (
                <div className="flex gap-2 print:hidden">
                  {["pending", "failed"].includes(order.paymentStatus) &&
                    order.status !== "cancelled" && (
                      <Button
                        small
                        onClick={() => update.mutate({ paymentStatus: "paid" })}
                      >
                        Mark as paid
                      </Button>
                    )}
                  {isPaid && (
                    <Button small onClick={() => setDialog("refund")}>
                      Record refund
                    </Button>
                  )}
                </div>
              )
            }
          >
            {canManage ? (
              <SaveField
                label="Payment reference"
                hint="Bank or wallet transaction number"
                value={order.paymentReference || ""}
                onSave={(paymentReference) =>
                  update.mutate({ paymentReference })
                }
              />
            ) : (
              <p>{order.paymentReference || "No reference"}</p>
            )}
          </Card>
          {canManage && <Notes order={order} />}
        </div>
        <div className="space-y-5">
          <Card
            title="Delivery"
            actions={
              canManage && (
                <div className="flex gap-1 print:hidden">
                  <Button
                    small
                    variant="quiet"
                    onClick={() => setDialog("address")}
                  >
                    Edit
                  </Button>
                </div>
              )
            }
          >
            <AddressBlock address={order.shippingAddressDetails} />
            {order.orderNotes && (
              <p className="mt-3 rounded-control bg-warn-soft px-3 py-2">
                <span className="block text-sm font-medium text-warn">
                  Note from the customer
                </span>
                {order.orderNotes}
              </p>
            )}
            {order.trackingNumber || order.courier ? (
              <div className="mt-4 border-t border-line pt-3">
                <p className="text-sm text-muted">
                  {order.courier || "Courier"}
                </p>
                {order.trackingUrl ? (
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-4"
                  >
                    {order.trackingNumber || "Track"}
                  </a>
                ) : (
                  order.trackingNumber
                )}
                {canManage && (
                  <Button
                    small
                    variant="quiet"
                    className="ml-2 print:hidden"
                    onClick={() => setDialog("ship")}
                  >
                    Edit
                  </Button>
                )}
              </div>
            ) : (
              canManage &&
              order.status === "shipped" && (
                <Button
                  small
                  className="mt-3"
                  onClick={() => setDialog("ship")}
                >
                  Add tracking
                </Button>
              )
            )}
          </Card>
          <Card title="Customer">
            {order.user && can("customers.view") ? (
              <Link
                to={`/customers/${order.user._id}`}
                className="underline underline-offset-4"
              >
                {customerName(order)}
              </Link>
            ) : (
              <p>{customerName(order)}</p>
            )}
            <p className="text-sm text-muted">
              {order.user ? "Has an account" : "Guest"}
            </p>
            <p className="mt-2 break-words">
              <a
                href={`mailto:${order.billingAddress.email}`}
                className="hover:underline"
              >
                {order.billingAddress.email}
              </a>
              <br />
              <a
                href={`tel:${order.billingAddress.phone}`}
                className="hover:underline"
              >
                {order.billingAddress.phone}
              </a>
            </p>
            {order.shipToDifferentAddress && (
              <div className="mt-3 border-t border-line pt-3">
                <p className="text-sm text-muted">Billing address</p>
                <AddressBlock address={order.billingAddress} />
              </div>
            )}
          </Card>
          <Card title="History" className="print:hidden">
            {order.timeline?.length ? (
              <ol className="space-y-3">
                {[...order.timeline].reverse().map((item, index) => (
                  <li key={index}>
                    {item.event}
                    <span className="block text-sm text-muted">
                      {[item.userName, dateTime(item.createdAt)]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-ink-2">No changes recorded</p>
            )}
          </Card>
        </div>
      </div>
      {dialog === "ship" && (
        <ShipDialog
          order={order}
          canShip={next.includes("shipped")}
          busy={update.isPending}
          onClose={() => setDialog(null)}
          onSave={(changes) => update.mutate(changes)}
        />
      )}
      {dialog === "refund" && (
        <RefundDialog
          order={order}
          max={refundable}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "address" && (
        <AddressDialog
          address={order.shippingAddressDetails}
          busy={update.isPending}
          onClose={() => setDialog(null)}
          onSave={(shippingAddressDetails) =>
            update.mutate({ shippingAddressDetails })
          }
        />
      )}
    </div>
  );
}

const Row = ({
  label: name,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) => (
  <div
    className={`flex justify-between ${strong ? "pt-1 text-lg font-medium" : ""}`}
  >
    <dt className={strong ? "" : "text-ink-2"}>{name}</dt>
    <dd>{value}</dd>
  </div>
);

const AddressBlock = ({ address }: { address: Address }) => (
  <address className="not-italic">
    {[
      [address.firstName, address.lastName].filter(Boolean).join(" "),
      address.company,
      address.streetAddress,
      address.streetAddress2,
      [address.city, address.province, address.postcode]
        .filter(Boolean)
        .join(", "),
      address.phone,
    ]
      .filter(Boolean)
      .map((line, index) => (
        <span key={index} className="block">
          {line}
        </span>
      ))}
  </address>
);

function SaveField({
  label: name,
  hint,
  value,
  onSave,
}: {
  label: string;
  hint?: string;
  value: string;
  onSave: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(text);
      }}
    >
      <Input
        label={name}
        className="flex-1"
        placeholder={hint}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <Button type="submit" disabled={text === value} className="print:hidden">
        Save
      </Button>
    </form>
  );
}

function Notes({ order }: { order: Order }) {
  const [text, setText] = useState("");
  const add = useAction(
    () => api.post(`/orders/${order._id}/notes`, { text }),
    {
      refresh: [`/orders/${order._id}`],
      onDone: () => setText(""),
    },
  );
  return (
    <Card
      title="Staff notes"
      description="Customers never see these"
      className="print:hidden"
    >
      {Boolean(order.internalNotes?.length) && (
        <ul className="mb-4 space-y-3">
          {order.internalNotes!.map((note, index) => (
            <li key={index}>
              <p className="whitespace-pre-wrap">{note.text}</p>
              <p className="text-sm text-muted">
                {note.userName}, {dateTime(note.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim()) add.mutate();
        }}
      >
        <Textarea
          label="Add a note"
          rows={2}
          maxLength={1000}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Button
          type="submit"
          className="mt-2"
          disabled={!text.trim()}
          busy={add.isPending}
        >
          Add note
        </Button>
      </form>
    </Card>
  );
}

function ShipDialog({
  order,
  canShip,
  busy,
  onClose,
  onSave,
}: {
  order: Order;
  canShip: boolean;
  busy: boolean;
  onClose: () => void;
  onSave: (changes: Partial<Order>) => void;
}) {
  const [form, setForm] = useState({
    courier: order.courier || "",
    trackingNumber: order.trackingNumber || "",
    trackingUrl: order.trackingUrl || "",
  });
  const bind = (name: keyof typeof form) => ({
    value: form[name],
    onChange: (event: { target: { value: string } }) =>
      setForm({ ...form, [name]: event.target.value }),
  });
  return (
    <Dialog
      title={canShip ? "Mark as shipped" : "Tracking"}
      onClose={onClose}
      onSubmit={() => onSave(canShip ? { ...form, status: "shipped" } : form)}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" busy={busy}>
            {canShip ? "Mark as shipped" : "Save"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input label="Courier" required={false} {...bind("courier")} />
        <Input
          label="Tracking number"
          required={false}
          {...bind("trackingNumber")}
        />
        <Input
          label="Tracking link"
          type="url"
          required={false}
          hint="Customers see this when they track the order"
          placeholder="https://"
          {...bind("trackingUrl")}
        />
      </div>
    </Dialog>
  );
}

function RefundDialog({
  order,
  max,
  onClose,
}: {
  order: Order;
  max: number;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState(max);
  const [note, setNote] = useState("");
  const refund = useAction(
    () => api.post(`/orders/${order._id}/refunds`, { amount, note }),
    { refresh: REFRESH, done: "Refund recorded", onDone: onClose },
  );
  return (
    <Dialog
      title="Record a refund"
      onClose={onClose}
      onSubmit={() => refund.mutate()}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" busy={refund.isPending}>
            Record refund
          </Button>
        </>
      }
    >
      <p className="mb-4 text-ink-2">
        Send the money yourself through{" "}
        {PAYMENT_METHODS[order.paymentMethod] || "your bank"}, then record it
        here so your reports stay right.
      </p>
      <div className="space-y-4">
        <NumberInput
          label="Amount"
          prefix="৳"
          required
          max={max}
          hint={`Up to ${money(max)}`}
          value={amount}
          onChange={setAmount}
        />
        <Input
          label="Note"
          required={false}
          maxLength={200}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
    </Dialog>
  );
}

const ADDRESS_FIELDS: [keyof Address, string, boolean?][] = [
  ["firstName", "First name"],
  ["lastName", "Last name"],
  ["streetAddress", "Street address", true],
  ["streetAddress2", "Apartment or floor", true],
  ["city", "Area"],
  ["province", "District"],
  ["postcode", "Postcode"],
  ["phone", "Phone"],
];

function AddressDialog({
  address,
  busy,
  onClose,
  onSave,
}: {
  address: Address;
  busy: boolean;
  onClose: () => void;
  onSave: (address: Address) => void;
}) {
  const [form, setForm] = useState(address);
  return (
    <Dialog
      title="Delivery address"
      onClose={onClose}
      onSubmit={() => onSave(form)}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" busy={busy}>
            Save
          </Button>
        </>
      }
    >
      <p className="mb-4 text-ink-2">
        The delivery charge stays as the customer agreed it.
      </p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        {ADDRESS_FIELDS.map(([name, title, wide]) => (
          <Input
            key={name}
            label={title}
            className={wide ? "col-span-2" : ""}
            value={form[name] || ""}
            onChange={(event) =>
              setForm({ ...form, [name]: event.target.value })
            }
          />
        ))}
      </div>
    </Dialog>
  );
}
