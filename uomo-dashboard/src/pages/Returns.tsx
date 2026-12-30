import { useState } from "react";
import { Link } from "react-router";
import { DataTable } from "../components/DataTable";
import { Dialog } from "../components/Dialog";
import {
  Button,
  Card,
  Checkbox,
  Empty,
  NumberInput,
  PageHeader,
  Status,
  Tabs,
  Tag,
  Textarea,
} from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { date, label, money, orderNumber } from "../lib/format";
import { useAction, useList, useListState } from "../lib/hooks";

type Return = {
  _id: string;
  order: { _id: string; total: number; refundedAmount?: number } | string;
  user?: { name: string; email?: string; phone?: string };
  items: { productName: string; quantity: number; price: number }[];
  reason: string;
  details?: string;
  status: string;
  refundAmount: number;
  response?: string;
  createdAt: string;
};

const orderId = (row: Return) =>
  typeof row.order === "string" ? row.order : row.order?._id;

export default function Returns() {
  const { values, set, page } = useListState();
  const query = useList<Return>("/returns", { status: values.status, page });
  const [selected, setSelected] = useState<string | null>(null);
  const openId = selected || values.open;
  const open = query.data?.items.find((row) => row._id === openId);

  return (
    <>
      <PageHeader title="Returns" />
      <Card flush>
        <Tabs
          label="Return status"
          value={values.status || ""}
          onChange={(status) => set({ status })}
          items={[
            "",
            "requested",
            "approved",
            "received",
            "refunded",
            "rejected",
          ].map((value) => ({ value, label: value ? label(value) : "All" }))}
        />
        <DataTable
          label="Returns"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          onRowClick={(row) => setSelected(row._id)}
          columns={[
            {
              key: "items",
              label: "Items",
              render: (row) => (
                <button
                  type="button"
                  className="text-left font-medium underline-offset-4 hover:underline"
                  onClick={() => setSelected(row._id)}
                >
                  {row.items
                    .map((item) => `${item.quantity} × ${item.productName}`)
                    .join(", ")}
                </button>
              ),
            },
            {
              key: "reason",
              label: "Reason",
              render: (row) => label(row.reason),
            },
            {
              key: "order",
              label: "Order",
              render: (row) => <Tag>{orderNumber(orderId(row) || "")}</Tag>,
            },
            {
              key: "customer",
              label: "Customer",
              render: (row) => row.user?.name || "–",
            },
            {
              key: "date",
              label: "Requested",
              render: (row) => date(row.createdAt),
            },
            {
              key: "status",
              label: "Status",
              render: (row) => <Status value={row.status} />,
            },
            {
              key: "refund",
              label: "Refund",
              align: "right",
              render: (row) => money(row.refundAmount),
            },
          ]}
          empty={
            <Empty title="No returns">
              Customers can ask for a return from their account when returns are
              on in Settings.
            </Empty>
          }
        />
      </Card>
      {open && (
        <ReturnDrawer
          key={open._id + open.status}
          item={open}
          onClose={() => {
            setSelected(null);
            set({ open: "", page: String(page) });
          }}
        />
      )}
    </>
  );
}

const NEXT: Record<string, [status: string, label: string][]> = {
  requested: [
    ["rejected", "Reject"],
    ["approved", "Approve"],
  ],
  approved: [
    ["rejected", "Reject"],
    ["received", "Items received"],
  ],
  received: [["refunded", "Record refund"]],
};

function ReturnDrawer({
  item,
  onClose,
}: {
  item: Return;
  onClose: () => void;
}) {
  const { can } = useAuth();
  const [response, setResponse] = useState(item.response || "");
  const [refundAmount, setRefundAmount] = useState(item.refundAmount);
  const [restock, setRestock] = useState(true);
  const update = useAction(
    (status: string) =>
      api.put(`/returns/${item._id}`, {
        status,
        response,
        refundAmount,
        ...(status === "received" && { restock }),
      }),
    {
      refresh: ["/returns", "/orders", "/analytics", "/inventory"],
      done: "Return updated",
      onDone: onClose,
    },
  );
  const steps = can("orders.manage") ? NEXT[item.status] || [] : [];
  return (
    <Dialog
      drawer
      title="Return request"
      onClose={onClose}
      footer={
        steps.length > 0 &&
        steps.map(([status, text]) => (
          <Button
            key={status}
            variant={status === "rejected" ? "danger" : "primary"}
            busy={update.isPending && update.variables === status}
            onClick={() => update.mutate(status)}
          >
            {text}
          </Button>
        ))
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <Status value={item.status} />
          <Link
            to={`/orders/${orderId(item)}`}
            className="underline underline-offset-4"
          >
            Open order {orderNumber(orderId(item) || "")}
          </Link>
        </div>
        <ul className="rounded-control border border-line">
          {item.items.map((line, index) => (
            <li
              key={index}
              className="flex justify-between gap-3 border-b border-line px-4 py-2 last:border-0"
            >
              <span>
                {line.quantity} × {line.productName}
              </span>
              <span className="tabular-nums">
                {money(line.price * line.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div>
          <p className="text-sm text-muted">{item.user?.name} wrote</p>
          <p>{label(item.reason)}</p>
          {item.details && (
            <p className="mt-1 whitespace-pre-wrap">{item.details}</p>
          )}
        </div>
        {steps.length > 0 ? (
          <>
            <NumberInput
              label="Refund amount"
              prefix="৳"
              value={refundAmount}
              onChange={setRefundAmount}
              hint="Send the money yourself, then record it"
            />
            <Textarea
              label="Reply to the customer"
              required={false}
              maxLength={1000}
              hint="Shown with the return in their account"
              value={response}
              onChange={(event) => setResponse(event.target.value)}
            />
            {item.status === "approved" && (
              <Checkbox
                label="Put the items back into stock when received"
                checked={restock}
                onChange={(event) => setRestock(event.target.checked)}
              />
            )}
          </>
        ) : (
          item.response && (
            <div>
              <p className="text-sm text-muted">Your reply</p>
              <p className="whitespace-pre-wrap">{item.response}</p>
            </div>
          )
        )}
      </div>
    </Dialog>
  );
}
