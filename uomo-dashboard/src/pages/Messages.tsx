import { useEffect, useState } from "react";
import { DataTable } from "../components/DataTable";
import { Dialog, useConfirm } from "../components/Dialog";
import {
  Button,
  Card,
  Empty,
  PageHeader,
  Status,
  Tabs,
} from "../components/ui";
import { api } from "../lib/api";
import { dateTime, label } from "../lib/format";
import { useAction, useList, useListState } from "../lib/hooks";

type Message = {
  _id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
};

export default function Messages() {
  const { values, set, page } = useListState();
  const query = useList<Message>("/contact", { status: values.status, page });
  const [selected, setSelected] = useState<Message | null>(null);
  const open =
    selected || query.data?.items.find((row) => row._id === values.open);
  return (
    <>
      <PageHeader title="Messages" description="Sent from the contact form" />
      <Card flush>
        <Tabs
          label="Message status"
          value={values.status || ""}
          onChange={(status) => set({ status })}
          items={[
            { value: "", label: "Inbox" },
            ...["new", "replied", "archived"].map((value) => ({
              value,
              label: label(value),
            })),
          ]}
        />
        <DataTable
          label="Messages"
          query={query}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          onRowClick={setSelected}
          columns={[
            {
              key: "message",
              label: "Message",
              render: (row) => (
                <button
                  type="button"
                  className="text-left"
                  onClick={() => setSelected(row)}
                >
                  <span className={row.status === "new" ? "font-medium" : ""}>
                    {row.name}
                  </span>
                  <span className="line-clamp-1 max-w-2xl text-ink-2">
                    {row.message}
                  </span>
                </button>
              ),
            },
            {
              key: "status",
              label: "Status",
              render: (row) => <Status value={row.status} />,
            },
            {
              key: "date",
              label: "Received",
              align: "right",
              className: "whitespace-nowrap",
              render: (row) => dateTime(row.createdAt),
            },
          ]}
          empty={
            <Empty title="No messages">
              Messages from the contact page appear here.
            </Empty>
          }
        />
      </Card>
      {open && (
        <MessageDrawer
          key={open._id}
          message={open}
          onClose={() => {
            setSelected(null);
            set({ open: "", page: String(page) });
          }}
        />
      )}
    </>
  );
}

function MessageDrawer({
  message,
  onClose,
}: {
  message: Message;
  onClose: () => void;
}) {
  const confirm = useConfirm();
  const refresh = ["/contact", "/analytics"];
  const mark = useAction(
    (status: string) => api.put(`/contact/${message._id}`, { status }),
    { refresh },
  );
  const remove = useAction(() => api.delete(`/contact/${message._id}`), {
    refresh,
    done: "Message deleted",
    onDone: onClose,
  });
  const { mutate } = mark;
  const isNew = message.status === "new";
  useEffect(() => {
    if (isNew) mutate("read");
  }, [isNew, mutate]);

  return (
    <Dialog
      drawer
      title={message.name}
      onClose={onClose}
      footer={
        <>
          <Button
            variant="danger"
            className="mr-auto"
            onClick={async () => {
              if (
                await confirm({
                  title: "Delete this message?",
                  confirm: "Delete",
                  danger: true,
                })
              ) {
                remove.mutate();
              }
            }}
          >
            Delete
          </Button>
          <Button
            onClick={() =>
              mark.mutate(message.status === "archived" ? "read" : "archived", {
                onSuccess: onClose,
              })
            }
          >
            {message.status === "archived" ? "Move to inbox" : "Archive"}
          </Button>
          <a
            href={`mailto:${message.email}?subject=${encodeURIComponent("Your message to our store")}`}
            onClick={() => mark.mutate("replied")}
            className="inline-flex h-10 items-center rounded-control bg-ink px-4 font-medium text-on-ink hover:bg-ink/85"
          >
            Reply by email
          </a>
        </>
      }
    >
      <p className="text-sm text-muted">
        {message.email}, {dateTime(message.createdAt)}
      </p>
      <p className="mt-4 whitespace-pre-wrap">{message.message}</p>
    </Dialog>
  );
}
