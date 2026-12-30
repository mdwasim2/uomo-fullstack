import { Download, Trash2 } from "lucide-react";
import { DataTable, SearchBox, Toolbar } from "../components/DataTable";
import { useConfirm } from "../components/Dialog";
import {
  Button,
  Card,
  Empty,
  IconButton,
  PageHeader,
  Status,
} from "../components/ui";
import { api } from "../lib/api";
import { date } from "../lib/format";
import { useAction, useList, useListState } from "../lib/hooks";

type Subscriber = {
  _id: string;
  email: string;
  source?: string;
  isActive: boolean;
  createdAt: string;
};

export default function Subscribers() {
  const { values, set, page } = useListState();
  const query = useList<Subscriber>("/newsletter", {
    search: values.search,
    page,
  });
  const confirm = useConfirm();
  const download = useAction(() =>
    api.download("/newsletter/export", "subscribers.csv"),
  );
  const remove = useAction((id: string) => api.delete(`/newsletter/${id}`), {
    refresh: ["/newsletter"],
    done: "Subscriber removed",
  });
  return (
    <>
      <PageHeader
        title="Newsletter subscribers"
        description="Export the list to send with your email service"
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
            label="Search email"
            value={values.search || ""}
            onChange={(search) => set({ search })}
          />
        </Toolbar>
        <DataTable
          label="Subscribers"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          columns={[
            { key: "email", label: "Email", render: (row) => row.email },
            {
              key: "source",
              label: "Signed up in",
              render: (row) => row.source || "–",
            },
            {
              key: "date",
              label: "Joined",
              render: (row) => date(row.createdAt),
            },
            {
              key: "status",
              label: "Status",
              render: (row) =>
                row.isActive ? (
                  <Status value="active">Subscribed</Status>
                ) : (
                  <Status value="off">Unsubscribed</Status>
                ),
            },
            {
              key: "remove",
              label: "",
              align: "right",
              render: (row) => (
                <IconButton
                  icon={Trash2}
                  label={`Remove ${row.email}`}
                  onClick={async () => {
                    if (
                      await confirm({
                        title: `Remove ${row.email}?`,
                        confirm: "Remove",
                        danger: true,
                      })
                    ) {
                      remove.mutate(row._id);
                    }
                  }}
                />
              ),
            },
          ]}
          empty={
            <Empty title="No subscribers yet">
              People join from the footer, the popup or a newsletter section.
            </Empty>
          }
        />
      </Card>
    </>
  );
}
