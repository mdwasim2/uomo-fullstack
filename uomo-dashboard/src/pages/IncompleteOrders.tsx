import { DataTable, SearchBox, Toolbar } from "../components/DataTable";
import { Button, Card, Empty, PageHeader, Thumb } from "../components/ui";
import { ago, money, plural } from "../lib/format";
import { useList, useListState } from "../lib/hooks";

type IncompleteOrder = {
  _id: string;
  user?: { _id: string; name: string; email?: string; phone?: string };
  items: {
    _id: string;
    product?: { _id: string; name: string; images: string[] };
    color?: string;
    size?: string;
    quantity: number;
  }[];
  total: number;
  updatedAt: string;
};

export default function IncompleteOrders() {
  const { values, set, page } = useListState();
  const query = useList<IncompleteOrder>("/cart/incomplete", {
    search: values.search,
    customer: values.customer,
    page,
  });
  return (
    <>
      <PageHeader
        title="Incomplete orders"
        description="Signed-in customers who added products to their cart but have not ordered yet"
      />
      <Card flush>
        <Toolbar>
          {values.customer ? (
            <Button small onClick={() => set({ customer: "" })}>
              Show all customers
            </Button>
          ) : (
            <SearchBox
              label="Search name, phone or email"
              value={values.search || ""}
              onChange={(search) => set({ search })}
            />
          )}
        </Toolbar>
        <DataTable
          label="Incomplete orders"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          columns={[
            {
              key: "customer",
              label: "Customer",
              render: ({ user }) => (
                <>
                  <span className="block font-medium">
                    {user?.name || "Deleted account"}
                  </span>
                  <span className="block text-sm text-muted">
                    {[user?.phone, user?.email].filter(Boolean).join(", ")}
                  </span>
                </>
              ),
            },
            {
              key: "items",
              label: "Products",
              render: ({ items }) => (
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li key={item._id} className="flex items-center gap-3">
                      <Thumb src={item.product?.images?.[0]} size={32} />
                      <span>
                        {item.product?.name || "Deleted product"}
                        <span className="block text-sm text-muted">
                          {[
                            item.color,
                            item.size,
                            plural(item.quantity, "item"),
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              ),
            },
            {
              key: "updated",
              label: "Last change",
              render: (row) => (
                <span className="text-ink-2">{ago(row.updatedAt)}</span>
              ),
            },
            {
              key: "total",
              label: "Total",
              align: "right",
              render: (row) => money(row.total),
            },
          ]}
          empty={
            <Empty title="No incomplete orders">
              {values.customer
                ? "This customer has ordered or emptied their cart."
                : "Carts appear here until the customer places the order."}
            </Empty>
          }
        />
      </Card>
    </>
  );
}
