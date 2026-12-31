import { useState } from "react";
import { Plus } from "lucide-react";
import { Dialog, useConfirm } from "../../components/Dialog";
import { Fields, type Values } from "../../components/Fields";
import { Sortable } from "../../components/Sortable";
import {
  Button,
  Card,
  Empty,
  LoadError,
  PageHeader,
  PageSkeleton,
  PublishNote,
  Status,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useAction, useList } from "../../lib/hooks";

type Question = {
  _id: string;
  question: string;
  answer: string;
  group?: string;
  isActive: boolean;
};

export default function Faq() {
  const query = useList<Question>("/cms/admin/faqs");
  const [editing, setEditing] = useState<{
    id?: string;
    values: Values;
  } | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const { canPublish } = useAuth();
  const isLocked =
    !canPublish && Boolean(editing?.id) && Boolean(editing?.values.isActive);
  const confirm = useConfirm();
  const options = {
    refresh: ["/cms/admin/faqs"],
    onDone: () => setEditing(null),
  };
  const save = useAction(
    ({ id, values }: { id?: string; values: Values }) =>
      id
        ? api.put(`/cms/admin/faqs/${id}`, values)
        : api.post("/cms/admin/faqs", values),
    { ...options, done: "Question saved" },
  );
  const remove = useAction(
    (id: string) => api.delete(`/cms/admin/faqs/${id}`),
    {
      ...options,
      done: "Question deleted",
    },
  );
  const reorder = useAction(
    (ids: string[]) => api.put("/cms/admin/faqs/order", { ids }),
    {
      refresh: ["/cms/admin/faqs"],
    },
  );

  if (query.isError) return <LoadError message={errorMessage(query.error)} />;
  if (!query.data) return <PageSkeleton />;
  const items = [...query.data.items].sort(
    (a, b) => order.indexOf(a._id) - order.indexOf(b._id),
  );
  const add = (
    <Button
      variant="primary"
      icon={Plus}
      onClick={() =>
        setEditing({ values: { isActive: canPublish, group: "General" } })
      }
    >
      Add question
    </Button>
  );
  return (
    <>
      <PageHeader
        title="FAQ"
        description={canPublish ? "Drag to change the order" : undefined}
        actions={add}
      />
      <Card flush>
        {items.length ? (
          <Sortable
            items={items}
            getId={(item) => item._id}
            onChange={(next) => {
              const ids = next.map((item) => item._id);
              setOrder(ids);
              reorder.mutate(ids);
            }}
          >
            {(item, handle) => (
              <div className="flex items-center gap-2 border-b border-line py-2 pr-5 pl-3">
                {canPublish && handle}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{item.question}</p>
                  <p className="truncate text-sm text-muted">{item.answer}</p>
                </div>
                {!item.isActive && <Status value="draft">Hidden</Status>}
                <span className="text-sm text-muted max-sm:hidden">
                  {item.group}
                </span>
                <Button
                  small
                  onClick={() =>
                    setEditing({
                      id: item._id,
                      values: {
                        question: item.question,
                        answer: item.answer,
                        group: item.group || "",
                        isActive: item.isActive,
                      },
                    })
                  }
                >
                  Edit
                </Button>
              </div>
            )}
          </Sortable>
        ) : (
          <Empty title="No questions yet" action={add}>
            Answer what customers ask most, such as delivery times and payment.
          </Empty>
        )}
      </Card>
      {editing && (
        <Dialog
          drawer
          title={editing.id ? "Edit question" : "Add question"}
          onClose={() => setEditing(null)}
          onSubmit={() => save.mutate(editing)}
          footer={
            <>
              {editing.id && !isLocked && (
                <Button
                  variant="danger"
                  className="mr-auto"
                  onClick={async () => {
                    if (
                      await confirm({
                        title: "Delete this question?",
                        confirm: "Delete",
                        danger: true,
                      })
                    ) {
                      remove.mutate(editing.id!);
                    }
                  }}
                >
                  Delete
                </Button>
              )}
              <Button onClick={() => setEditing(null)}>Cancel</Button>
              <Button
                type="submit"
                variant="primary"
                busy={save.isPending}
                disabled={isLocked}
              >
                Save
              </Button>
            </>
          }
        >
          <PublishNote show={!canPublish} isLive={isLocked} />
          <Fields
            values={editing.values}
            onChange={(values) => setEditing({ ...editing, values })}
            fields={[
              { name: "question", label: "Question", required: true },
              {
                name: "answer",
                label: "Answer",
                type: "textarea",
                required: true,
              },
              {
                name: "group",
                label: "Group",
                hint: "Questions in a group appear together",
              },
              {
                name: "isActive",
                label: "Show in the store",
                type: "switch",
                when: () => canPublish,
              },
            ]}
          />
        </Dialog>
      )}
    </>
  );
}
