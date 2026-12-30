import { CrudPage } from "../components/CrudPage";
import { Button, Status } from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { date } from "../lib/format";
import { useAction } from "../lib/hooks";

type Brand = {
  _id: string;
  name: string;
  status: string;
  isActive: boolean;
  merchant?: { name?: string; businessName?: string };
  createdAt: string;
};

export default function Brands() {
  const { isMerchant } = useAuth();
  const decide = useAction(
    ({ id, step }: { id: string; step: "approve" | "reject" }) =>
      api.put(`/brands/${id}/${step}`),
    { refresh: ["/brands"], done: "Brand updated" },
  );
  return (
    <CrudPage<Brand>
      title="Brands"
      noun="brand"
      url="/brands"
      listUrl={isMerchant ? "/brands/merchant/my-brands" : "/brands"}
      emptyText="Brands help customers filter the shop."
      newItem={{ name: "" }}
      toForm={(row) => ({ name: row.name })}
      fields={[{ name: "name", label: "Name", required: true }]}
      filters={[
        {
          name: "status",
          label: "Any status",
          options: ["pending", "approved", "rejected"].map((value) => ({
            value,
            label: value.charAt(0).toUpperCase() + value.slice(1),
          })),
        },
      ]}
      columns={[
        { key: "name", label: "Brand", render: (row) => row.name },
        {
          key: "merchant",
          label: "Added by",
          render: (row) =>
            row.merchant?.businessName || row.merchant?.name || "–",
        },
        { key: "date", label: "Added", render: (row) => date(row.createdAt) },
        {
          key: "status",
          label: "Status",
          render: (row) => <Status value={row.status} />,
        },
      ]}
      extra={(row, close) =>
        !isMerchant &&
        row.status !== "approved" && (
          <div className="mt-6 flex gap-2 border-t border-line pt-4">
            <Button
              onClick={() =>
                decide.mutate(
                  { id: row._id, step: "approve" },
                  { onSuccess: close },
                )
              }
            >
              Approve
            </Button>
            {row.status === "pending" && (
              <Button
                variant="danger"
                onClick={() =>
                  decide.mutate(
                    { id: row._id, step: "reject" },
                    { onSuccess: close },
                  )
                }
              >
                Reject
              </Button>
            )}
          </div>
        )
      }
    />
  );
}
