import { DataTable, Filter, Toolbar } from "../../components/DataTable";
import { Button, Card, Empty, PageHeader } from "../../components/ui";
import { useAuth } from "../../lib/auth";
import { dateTime } from "../../lib/format";
import { useList, useListState } from "../../lib/hooks";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import type { List } from "../../lib/types";

type Entry = {
  _id: string;
  userName: string;
  action: string;
  subject?: string;
  ip?: string;
  createdAt: string;
};

const AREAS = [
  ["auth", "Sign-ins"],
  ["cms", "Homepage, pages and settings"],
  ["journals", "Journal"],
  ["media", "Media library"],
  ["categories", "Categories"],
  ["products", "Products"],
  ["orders", "Orders"],
  ["inventory", "Stock"],
  ["staff", "Staff and roles"],
].map(([value, label]) => ({ value, label }));

export default function Activity() {
  const { can } = useAuth();
  const { values, set, page } = useListState();
  const query = useList<Entry>("/staff/activity", {
    page,
    user: values.user,
    area: values.area,
    from: values.from,
    to: values.to,
  });
  const staff = useQuery({
    queryKey: ["/staff", "options"],
    queryFn: () => api.get<List<{ _id: string; name: string }>>("/staff"),
    enabled: can("staff.manage"),
  });
  const isFiltered = ["user", "area", "from", "to"].some((key) => values[key]);
  return (
    <>
      <PageHeader
        title="Activity"
        description="Sign-ins and everything staff changed, newest first"
      />
      <Card flush>
        <Toolbar>
          {staff.data && (
            <Filter
              label="Everyone"
              options={staff.data.items.map((item) => ({
                value: item._id,
                label: item.name,
              }))}
              value={values.user || ""}
              onChange={(user) => set({ user })}
            />
          )}
          <Filter
            label="Everything"
            options={AREAS}
            value={values.area || ""}
            onChange={(area) => set({ area })}
          />
          {(["from", "to"] as const).map((key) => (
            <input
              key={key}
              type="date"
              aria-label={key === "from" ? "From" : "To"}
              className="control w-auto"
              value={values[key] || ""}
              onChange={(event) => set({ [key]: event.target.value })}
            />
          ))}
        </Toolbar>
        <DataTable
          label="Activity"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          columns={[
            {
              key: "action",
              label: "Change",
              render: (row) => (
                <>
                  {row.action}
                  {row.subject && (
                    <span className="block text-sm break-words text-muted">
                      {row.subject}
                    </span>
                  )}
                </>
              ),
            },
            { key: "user", label: "By", render: (row) => row.userName },
            {
              key: "ip",
              label: "From",
              desktopOnly: true,
              render: (row) => <span className="text-ink-2">{row.ip}</span>,
            },
            {
              key: "date",
              label: "When",
              align: "right",
              render: (row) => dateTime(row.createdAt),
            },
          ]}
          empty={
            isFiltered ? (
              <Empty
                title="Nothing matches"
                action={
                  <Button
                    onClick={() =>
                      set({ user: "", area: "", from: "", to: "" })
                    }
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <Empty title="Nothing yet">
                Changes made in the dashboard are listed here.
              </Empty>
            )
          }
        />
      </Card>
    </>
  );
}
