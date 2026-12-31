import { useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { Plus } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useAction, useList, useListState } from "../lib/hooks";
import {
  DataTable,
  Filter,
  SearchBox,
  Toolbar,
  type Column,
} from "./DataTable";
import { Dialog, useConfirm } from "./Dialog";
import { Fields, type FieldDef, type Values } from "./Fields";
import {
  Button,
  Card,
  Empty,
  PageHeader,
  PublishNote,
  type Option,
} from "./ui";

/** A list with a drawer to add, edit and delete; enough for most records. */
export function CrudPage<T extends { _id: string }>({
  title,
  description,
  noun,
  url,
  listUrl = url,
  columns,
  fields,
  newItem,
  toForm = (row) => row as Values,
  toBody = (values) => values,
  searchable,
  filters = [],
  params,
  actions,
  emptyText,
  canDelete = true,
  extra,
  live,
}: {
  title: string;
  description?: string;
  noun: string;
  url: string;
  listUrl?: string;
  columns: Column<T>[];
  fields: FieldDef[];
  newItem: Values;
  toForm?: (row: T) => Values;
  toBody?: (values: Values) => Values;
  searchable?: boolean;
  filters?: { name: string; label: string; options: Option[] }[];
  params?: Record<string, unknown>;
  actions?: ReactNode;
  emptyText: string;
  canDelete?: boolean;
  /** Extra buttons for the record being edited */
  extra?: (row: T, close: () => void) => ReactNode;
  /** Records are on the website while `isActive` is on */
  live?: boolean;
}) {
  const { values, set, page } = useListState();
  const [, setParams] = useSearchParams();
  const query = useList<T>(listUrl, {
    ...params,
    page,
    search: values.search,
    ...Object.fromEntries(filters.map(({ name }) => [name, values[name]])),
  });
  const [editing, setEditing] = useState<{
    row: T | null;
    values: Values;
  } | null>(null);
  const confirm = useConfirm();
  const { canPublish } = useAuth();
  const mustDraft = live && !canPublish;
  const isLocked =
    mustDraft && (editing?.row as { isActive?: boolean } | null)?.isActive;
  const close = () => setEditing(null);
  const refresh = [url, listUrl];

  const save = useAction(
    ({ row, values: form }: { row: T | null; values: Values }) =>
      row
        ? api.put(`${url}/${row._id}`, toBody(form))
        : api.post(url, toBody(form)),
    {
      refresh,
      done: (_result, { row }) =>
        `${noun.charAt(0).toUpperCase()}${noun.slice(1)} ${row ? "saved" : "added"}`,
      onDone: close,
    },
  );
  const remove = useAction((id: string) => api.delete(`${url}/${id}`), {
    refresh,
    done: `${noun.charAt(0).toUpperCase()}${noun.slice(1)} deleted`,
    onDone: close,
  });
  const openRow = (row: T) => setEditing({ row, values: toForm(row) });
  const linkedColumns: Column<T>[] = columns.map((column, index) =>
    index
      ? column
      : {
          ...column,
          render: (row: T) => (
            <button
              type="button"
              className="text-left font-medium underline-offset-4 hover:underline"
              onClick={() => openRow(row)}
            >
              {column.render(row)}
            </button>
          ),
        },
  );
  const isFiltered = Boolean(
    values.search || filters.some(({ name }) => values[name]),
  );
  const add = (
    <Button
      variant="primary"
      icon={Plus}
      onClick={() => setEditing({ row: null, values: newItem })}
    >
      Add {noun}
    </Button>
  );

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            {actions}
            {add}
          </>
        }
      />
      <Card flush>
        {(searchable || filters.length > 0) && (
          <Toolbar>
            {searchable && (
              <SearchBox
                label={`Search ${title.toLowerCase()}`}
                value={values.search || ""}
                onChange={(search) => set({ search })}
              />
            )}
            {filters.map((filter) => (
              <Filter
                key={filter.name}
                label={filter.label}
                options={filter.options}
                value={values[filter.name] || ""}
                onChange={(value) => set({ [filter.name]: value })}
              />
            ))}
          </Toolbar>
        )}
        <DataTable
          label={title}
          query={query}
          columns={linkedColumns}
          onRowClick={openRow}
          page={page}
          onPage={(next) => set({ page: String(next) })}
          empty={
            isFiltered ? (
              <Empty
                title="Nothing matches"
                action={
                  <Button onClick={() => setParams({})}>Clear filters</Button>
                }
              />
            ) : (
              <Empty title={`No ${title.toLowerCase()} yet`} action={add}>
                {emptyText}
              </Empty>
            )
          }
        />
      </Card>
      {editing && (
        <Dialog
          drawer
          title={editing.row ? `Edit ${noun}` : `Add ${noun}`}
          onClose={close}
          onSubmit={() => save.mutate(editing)}
          footer={
            <>
              {editing.row && canDelete && !isLocked && (
                <Button
                  variant="danger"
                  className="mr-auto"
                  busy={remove.isPending}
                  onClick={async () => {
                    if (
                      await confirm({
                        title: `Delete this ${noun}?`,
                        confirm: "Delete",
                        danger: true,
                      })
                    ) {
                      remove.mutate(editing.row!._id);
                    }
                  }}
                >
                  Delete
                </Button>
              )}
              <Button onClick={close}>Cancel</Button>
              <Button
                variant="primary"
                type="submit"
                busy={save.isPending}
                disabled={isLocked}
              >
                Save
              </Button>
            </>
          }
        >
          <PublishNote show={Boolean(mustDraft)} isLive={Boolean(isLocked)} />
          <Fields
            fields={
              mustDraft
                ? fields.filter((field) => field.name !== "isActive")
                : fields
            }
            values={editing.values}
            onChange={(next) => setEditing({ ...editing, values: next })}
          />
          {editing.row && extra?.(editing.row, close)}
        </Dialog>
      )}
    </>
  );
}
