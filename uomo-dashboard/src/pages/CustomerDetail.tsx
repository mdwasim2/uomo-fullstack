import { useState } from "react";
import { Link, useParams } from "react-router";
import { useConfirm } from "../components/Dialog";
import {
  Button,
  Card,
  LoadError,
  PageHeader,
  PageSkeleton,
  Status,
  Tag,
  Textarea,
} from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { date, money, orderNumber } from "../lib/format";
import { useAction, useItem } from "../lib/hooks";

type SavedAddress = Partial<
  Record<"streetAddress" | "city" | "state" | "phone", string>
>;
type Customer = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  isActive?: boolean;
  adminNote?: string;
  createdAt: string;
  billingAddress?: SavedAddress;
  shippingAddress?: SavedAddress;
  totals: { orders: number; spent: number; average: number; reviews: number };
  recentOrders: {
    _id: string;
    total: number;
    status: string;
    createdAt: string;
  }[];
};

export default function CustomerDetail() {
  const { id } = useParams();
  const { can } = useAuth();
  const { data, isError, error, refetch } = useItem<Customer>(
    `/customers/${id}`,
  );
  const confirm = useConfirm();
  const block = useAction(
    (isActive: boolean) =>
      api.put(`/auth/users/${id}/toggle-active`, { isActive }),
    {
      refresh: ["/customers"],
      done: (_result, isActive) =>
        isActive ? "Account unblocked" : "Account blocked",
    },
  );
  if (isError)
    return (
      <LoadError message={errorMessage(error)} onRetry={() => refetch()} />
    );
  if (!data) return <PageSkeleton />;
  const isBlocked = data.isActive === false;
  const address = [data.shippingAddress, data.billingAddress].find(
    (item) => item?.streetAddress,
  );
  return (
    <>
      <title>{`${data.name} | Uomo admin`}</title>
      <PageHeader
        back={{ to: "/customers", label: "Customers" }}
        title={
          <>
            {data.name}
            {isBlocked && <Status value="blocked" />}
          </>
        }
        description={`Customer since ${date(data.createdAt)}`}
        actions={
          can("customers.manage") && (
            <Button
              variant={isBlocked ? "secondary" : "danger"}
              busy={block.isPending}
              onClick={async () => {
                if (
                  isBlocked ||
                  (await confirm({
                    title: `Block ${data.name}?`,
                    body: "They are signed out and cannot sign in until you unblock them.",
                    confirm: "Block account",
                    danger: true,
                  }))
                ) {
                  block.mutate(isBlocked);
                }
              }}
            >
              {isBlocked ? "Unblock" : "Block account"}
            </Button>
          )
        }
      />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <dl className="grid gap-5 sm:grid-cols-3">
            {(
              [
                ["Spent", money(data.totals.spent)],
                ["Orders", data.totals.orders],
                ["Average order", money(Math.round(data.totals.average))],
              ] as const
            ).map(([name, value]) => (
              <div
                key={name}
                className="rounded-card border border-line bg-surface px-5 py-4"
              >
                <dt className="text-ink-2">{name}</dt>
                <dd className="mt-1 text-[28px] leading-9 font-medium">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <Card title="Recent orders" flush>
            {data.recentOrders.length ? (
              <ul>
                {data.recentOrders.map((order) => (
                  <li key={order._id}>
                    <Link
                      to={`/orders/${order._id}`}
                      className="flex items-center gap-3 border-t border-line px-5 py-3 hover:bg-ground"
                    >
                      <Tag>{orderNumber(order._id)}</Tag>
                      <span className="flex-1 text-ink-2">
                        {date(order.createdAt)}
                      </span>
                      <Status value={order.status} />
                      <span className="min-w-16 text-right tabular-nums">
                        {money(order.total)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 pb-5 text-ink-2">No orders yet</p>
            )}
          </Card>
        </div>
        <div className="space-y-5">
          <Card title="Contact">
            <p className="break-words">
              {data.email && (
                <a
                  className="block hover:underline"
                  href={`mailto:${data.email}`}
                >
                  {data.email}
                </a>
              )}
              {data.phone && (
                <a className="block hover:underline" href={`tel:${data.phone}`}>
                  {data.phone}
                </a>
              )}
            </p>
            {address && (
              <address className="mt-3 not-italic text-ink-2">
                {address.streetAddress}
                <br />
                {[address.city, address.state].filter(Boolean).join(", ")}
              </address>
            )}
          </Card>
          <Note
            key={data._id}
            id={data._id}
            value={data.adminNote || ""}
            canEdit={can("customers.manage")}
          />
        </div>
      </div>
    </>
  );
}

function Note({
  id,
  value,
  canEdit,
}: {
  id: string;
  value: string;
  canEdit: boolean;
}) {
  const [text, setText] = useState(value);
  const save = useAction(
    () => api.put(`/customers/${id}/note`, { adminNote: text }),
    {
      refresh: [`/customers/${id}`],
      done: "Note saved",
    },
  );
  return (
    <Card title="Note" description="Only staff see this">
      {canEdit ? (
        <>
          <Textarea
            label="Note about this customer"
            maxLength={2000}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Button
            className="mt-2"
            disabled={text === value}
            busy={save.isPending}
            onClick={() => save.mutate()}
          >
            Save note
          </Button>
        </>
      ) : (
        <p className="whitespace-pre-wrap text-ink-2">{value || "No note"}</p>
      )}
    </Card>
  );
}
