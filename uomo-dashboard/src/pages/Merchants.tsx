import { useState } from "react";
import { DataTable } from "../components/DataTable";
import { Dialog } from "../components/Dialog";
import {
  Button,
  Card,
  Empty,
  PageHeader,
  Status,
  Tabs,
} from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { date } from "../lib/format";
import { useAction, useList, useListState } from "../lib/hooks";

type Merchant = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  businessName?: string;
  businessAddress?: string;
  businessDescription?: string;
  merchantStatus: string;
  createdAt: string;
};

export default function Merchants() {
  const { can } = useAuth();
  const { values, set, page } = useListState();
  const query = useList<Merchant>("/auth/merchants", {
    status: values.status,
    page,
  });
  const [open, setOpen] = useState<Merchant | null>(null);
  const decide = useAction(
    (step: "approve" | "reject") =>
      api.put(`/auth/merchants/${open!._id}/${step}`),
    {
      refresh: ["/auth/merchants", "/analytics"],
      done: (_result, step) =>
        step === "approve" ? "Merchant approved" : "Merchant rejected",
      onDone: () => setOpen(null),
    },
  );
  return (
    <>
      <PageHeader
        title="Merchants"
        description="Businesses that sell through your store. Their products need your approval."
      />
      <Card flush>
        <Tabs
          label="Merchant status"
          value={values.status || ""}
          onChange={(status) => set({ status })}
          items={[
            { value: "", label: "All" },
            { value: "pending", label: "Waiting for approval" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
          ]}
        />
        <DataTable
          label="Merchants"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          onRowClick={setOpen}
          columns={[
            {
              key: "business",
              label: "Business",
              render: (row) => (
                <button
                  type="button"
                  className="text-left font-medium underline-offset-4 hover:underline"
                  onClick={() => setOpen(row)}
                >
                  {row.businessName || row.name}
                </button>
              ),
            },
            { key: "name", label: "Contact", render: (row) => row.name },
            {
              key: "email",
              label: "Email",
              render: (row) => row.email || row.phone,
            },
            {
              key: "date",
              label: "Applied",
              render: (row) => date(row.createdAt),
            },
            {
              key: "status",
              label: "Status",
              render: (row) => <Status value={row.merchantStatus} />,
            },
          ]}
          empty={
            <Empty title="No merchants here">
              Businesses can apply from the sign-in page of this dashboard.
            </Empty>
          }
        />
      </Card>
      {open && (
        <Dialog
          drawer
          title={open.businessName || open.name}
          onClose={() => setOpen(null)}
          footer={
            can("customers.manage") && (
              <>
                {open.merchantStatus !== "rejected" && (
                  <Button
                    variant="danger"
                    onClick={() => decide.mutate("reject")}
                  >
                    {open.merchantStatus === "approved"
                      ? "Withdraw approval"
                      : "Reject"}
                  </Button>
                )}
                {open.merchantStatus !== "approved" && (
                  <Button
                    variant="primary"
                    onClick={() => decide.mutate("approve")}
                  >
                    Approve
                  </Button>
                )}
              </>
            )
          }
        >
          <dl className="space-y-4">
            {[
              ["Contact", open.name],
              ["Email", open.email],
              ["Phone", open.phone],
              ["Address", open.businessAddress],
              ["What they sell", open.businessDescription],
              ["Applied", date(open.createdAt)],
            ]
              .filter(([, value]) => value)
              .map(([name, value]) => (
                <div key={name}>
                  <dt className="text-sm text-muted">{name}</dt>
                  <dd className="whitespace-pre-wrap">{value}</dd>
                </div>
              ))}
          </dl>
        </Dialog>
      )}
    </>
  );
}
