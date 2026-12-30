import { DataTable } from "../../components/DataTable";
import { Card, Empty, PageHeader } from "../../components/ui";
import { dateTime } from "../../lib/format";
import { useList, useListState } from "../../lib/hooks";

type Entry = {
  _id: string;
  userName: string;
  action: string;
  createdAt: string;
};

export default function Activity() {
  const { set, page } = useListState();
  const query = useList<Entry>("/staff/activity", { page });
  return (
    <>
      <PageHeader
        title="Activity"
        description="What staff changed, newest first"
      />
      <Card flush>
        <DataTable
          label="Activity"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          columns={[
            { key: "action", label: "Change", render: (row) => row.action },
            { key: "user", label: "By", render: (row) => row.userName },
            {
              key: "date",
              label: "When",
              align: "right",
              render: (row) => dateTime(row.createdAt),
            },
          ]}
          empty={
            <Empty title="Nothing yet">
              Changes made in the dashboard are listed here.
            </Empty>
          }
        />
      </Card>
    </>
  );
}
