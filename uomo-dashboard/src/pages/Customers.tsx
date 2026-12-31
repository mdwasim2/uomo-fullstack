import { Link } from "react-router";
import { Download } from "lucide-react";
import { DataTable, Filter, SearchBox, Toolbar } from "../components/DataTable";
import { Button, Card, Empty, PageHeader, Status } from "../components/ui";
import { api } from "../lib/api";
import { date, money } from "../lib/format";
import { useAction, useList, useListState } from "../lib/hooks";

type Customer = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  isActive?: boolean;
  orders: number;
  spent: number;
  lastOrderAt?: string;
  createdAt: string;
};

export default function Customers() {
  const { values, set, page } = useListState();
  const filters = { search: values.search, status: values.status };
  const query = useList<Customer>("/customers", {
    ...filters,
    sort: values.sort,
    page,
  });
  const download = useAction(() =>
    api.download("/customers/export", "customers.csv", filters),
  );
  return (
    <>
      <PageHeader
        title="Customers"
        description="People with an account. Guest orders are in Orders."
        actions={
          <Button
            icon={Download}
            busy={download.isPending}
            onClick={() => download.mutate()}
          >
            Export CSV
          </Button>
        }
      />
      <Card flush>
        <Toolbar>
          <SearchBox
            label="Search name, email or phone"
            value={values.search || ""}
            onChange={(search) => set({ search })}
          />
          <Filter
            label="All customers"
            value={values.status || ""}
            onChange={(status) => set({ status })}
            options={[
              { value: "active", label: "Active" },
              { value: "blocked", label: "Blocked" },
            ]}
          />
          <select
            aria-label="Sort"
            className="control w-auto"
            value={values.sort || ""}
            onChange={(event) => set({ sort: event.target.value })}
          >
            <option value="">Newest first</option>
            <option value="-spent">Highest spending</option>
            <option value="-orders">Most orders</option>
            <option value="name">Name</option>
          </select>
        </Toolbar>
        <DataTable
          label="Customers"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          rowLink={(row) => `/customers/${row._id}`}
          columns={[
            {
              key: "name",
              label: "Customer",
              render: (row) => (
                <>
                  <Link
                    to={`/customers/${row._id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {row.name}
                  </Link>
                  {row.isActive === false && (
                    <span className="ml-2">
                      <Status value="blocked" />
                    </span>
                  )}
                  <span className="block text-sm text-muted">
                    {row.email || row.phone}
                  </span>
                </>
              ),
            },
            {
              key: "joined",
              label: "Joined",
              render: (row) => date(row.createdAt),
            },
            {
              key: "last",
              label: "Last order",
              desktopOnly: true,
              render: (row) => date(row.lastOrderAt) || "–",
            },
            {
              key: "orders",
              label: "Orders",
              align: "right",
              render: (row) => (
                <>
                  {row.orders}
                  <span className="text-muted md:hidden">
                    {row.orders === 1 ? " order" : " orders"}
                  </span>
                </>
              ),
            },
            {
              key: "spent",
              label: "Spent",
              align: "right",
              render: (row) => money(row.spent),
            },
          ]}
          empty={
            <Empty title="No customers found">New accounts appear here.</Empty>
          }
        />
      </Card>
    </>
  );
}
