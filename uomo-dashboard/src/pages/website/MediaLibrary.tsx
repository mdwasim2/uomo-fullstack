import { useId, useRef, useState } from "react";
import { Copy, FileText, FolderInput, Replace } from "lucide-react";
import { Filter, SearchBox, Toolbar } from "../../components/DataTable";
import { Dialog, useConfirm } from "../../components/Dialog";
import {
  folderLabel,
  UploadButton,
  useFolders,
  useUpload,
} from "../../components/MediaPicker";
import { toast } from "../../components/toast";
import {
  Button,
  Card,
  Checkbox,
  Empty,
  Input,
  LoadError,
  PageHeader,
  Skeleton,
  Status,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { date, fileSize, plural } from "../../lib/format";
import { useAction, useItem, useList, useListState } from "../../lib/hooks";
import type { Media } from "../../lib/types";

const FILTERS = ["search", "folder", "kind", "missing"];

function MediaPicture({ item, className }: { item: Media; className: string }) {
  return item.kind === "file" ? (
    <span
      className={`flex flex-col items-center justify-center gap-2 rounded border border-line bg-raised text-ink-2 ${className}`}
    >
      <FileText size={32} strokeWidth={1.25} aria-hidden />
      PDF
    </span>
  ) : (
    <img
      src={item.url}
      alt={item.alt || ""}
      loading="lazy"
      className={`rounded border border-line bg-raised object-contain ${className}`}
    />
  );
}

export default function MediaLibrary() {
  const { values, set, page } = useListState();
  const query = useList<Media>("/media", {
    ...Object.fromEntries(FILTERS.map((key) => [key, values[key]])),
    page,
    limit: 48,
  });
  const folders = useFolders();
  const [open, setOpen] = useState<Media | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [isMoving, setIsMoving] = useState(false);
  const upload = useUpload(undefined, values.folder);
  const data = query.data;
  const isFiltered = FILTERS.some((key) => values[key]);
  const change = (changes: Record<string, string>) => {
    setSelected([]);
    set(changes);
  };

  return (
    <div
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const files = [...event.dataTransfer.files];
        if (files.length) upload.mutate(files);
      }}
    >
      <PageHeader
        title="Media library"
        description="JPG, PNG, WebP, GIF, AVIF or PDF, up to 8 MB each. You can also drop files on this page. Large pictures are made smaller for you."
        actions={<UploadButton allowFiles folder={values.folder} />}
      />
      <Card flush>
        <Toolbar>
          <SearchBox
            label="Search media"
            value={values.search || ""}
            onChange={(search) => change({ search })}
          />
          <Filter
            label="All folders"
            options={folders}
            value={values.folder || ""}
            onChange={(folder) => change({ folder })}
          />
          <Filter
            label="Pictures and files"
            options={[
              { value: "image", label: "Pictures" },
              { value: "file", label: "PDF files" },
            ]}
            value={values.kind || ""}
            onChange={(kind) => change({ kind })}
          />
          <Checkbox
            label="Without a description"
            checked={values.missing === "alt"}
            onChange={(event) =>
              change({ missing: event.target.checked ? "alt" : "" })
            }
          />
        </Toolbar>
        {selected.length > 0 && (
          <div
            role="status"
            className="flex flex-wrap items-center gap-3 border-b border-line bg-raised px-5 py-2"
          >
            {plural(selected.length, "file")} selected
            <Button small icon={FolderInput} onClick={() => setIsMoving(true)}>
              Move to a folder
            </Button>
            <Button small variant="quiet" onClick={() => setSelected([])}>
              Clear
            </Button>
          </div>
        )}
        {query.isError ? (
          <LoadError
            message={errorMessage(query.error)}
            onRetry={() => query.refetch()}
          />
        ) : !data ? (
          <div className="p-5">
            <Skeleton className="h-72" />
          </div>
        ) : data.items.length ? (
          <>
            <ul className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4 lg:grid-cols-6">
              {data.items.map((item) => (
                <li key={item._id} className="relative">
                  <button
                    type="button"
                    className="block w-full text-left"
                    onClick={() => setOpen(item)}
                  >
                    <MediaPicture
                      item={item}
                      className="aspect-square w-full"
                    />
                    <span className="mt-1 block truncate text-sm">
                      {item.filename}
                    </span>
                  </button>
                  <Checkbox
                    label={`Select ${item.filename}`}
                    hideLabel
                    className="absolute top-0 left-0 rounded-br bg-surface/90 px-2 pb-1.5"
                    checked={selected.includes(item._id)}
                    onChange={() =>
                      setSelected((current) =>
                        current.includes(item._id)
                          ? current.filter((id) => id !== item._id)
                          : [...current, item._id],
                      )
                    }
                  />
                </li>
              ))}
            </ul>
            {data.total > data.limit && (
              <div className="flex justify-center gap-2 border-t border-line p-4">
                <Button
                  disabled={page <= 1}
                  onClick={() => change({ page: String(page - 1) })}
                >
                  Newer
                </Button>
                <Button
                  disabled={page * data.limit >= data.total}
                  onClick={() => change({ page: String(page + 1) })}
                >
                  Older
                </Button>
              </div>
            )}
          </>
        ) : isFiltered ? (
          <Empty
            title="Nothing matches"
            action={
              <Button
                onClick={() =>
                  change(Object.fromEntries(FILTERS.map((key) => [key, ""])))
                }
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <Empty title="No files yet">
            Pictures you upload here or while editing are kept in one place.
          </Empty>
        )}
      </Card>
      {open && (
        <MediaDrawer
          key={open.url}
          item={open}
          onReplaced={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
      {isMoving && (
        <MoveDialog
          ids={selected}
          onClose={() => setIsMoving(false)}
          onMoved={() => setSelected([])}
        />
      )}
    </div>
  );
}

/** Folders exist as long as something is in them, so typing a new name works. */
function FolderInputField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const folders = useFolders();
  return (
    <>
      <Input
        label="Folder"
        hint="Choose one, or type a new name"
        maxLength={40}
        list={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <datalist id={id}>
        {folders.map((folder) => (
          <option key={folder.value} value={folderLabel(folder.value)} />
        ))}
      </datalist>
    </>
  );
}

function MoveDialog({
  ids,
  onClose,
  onMoved,
}: {
  ids: string[];
  onClose: () => void;
  onMoved: () => void;
}) {
  const [folder, setFolder] = useState("");
  const move = useAction(() => api.put("/media/move", { ids, folder }), {
    refresh: ["/media"],
    done: `Moved to ${folder}`,
    onDone: () => {
      onMoved();
      onClose();
    },
  });
  return (
    <Dialog
      title={`Move ${plural(ids.length, "file")}`}
      onClose={onClose}
      onSubmit={() => move.mutate()}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            variant="primary"
            disabled={!folder.trim()}
            busy={move.isPending}
          >
            Move
          </Button>
        </>
      }
    >
      <FolderInputField value={folder} onChange={setFolder} />
    </Dialog>
  );
}

function MediaDrawer({
  item,
  onClose,
  onReplaced,
}: {
  item: Media;
  onClose: () => void;
  onReplaced: (item: Media) => void;
}) {
  const [form, setForm] = useState({
    alt: item.alt || "",
    filename: item.filename,
    folder: folderLabel(item.folder),
  });
  const confirm = useConfirm();
  const input = useRef<HTMLInputElement>(null);
  const { data } = useItem<{ usage: string[] }>(`/media/${item._id}/usage`);
  const isFile = item.kind === "file";
  const refresh = ["/media"];
  const save = useAction(() => api.put(`/media/${item._id}`, form), {
    refresh,
    done: "Saved",
    onDone: onClose,
  });
  const replace = useAction(
    (file: File) => {
      const body = new FormData();
      body.append("file", file);
      return api.post<Media>(`/media/${item._id}/replace`, body);
    },
    {
      // It may be on any page of the website
      refresh: ["/"],
      done: "Replaced everywhere it is used",
      onDone: onReplaced,
    },
  );
  const remove = useAction(() => api.delete(`/media/${item._id}`), {
    refresh,
    done: "File deleted",
    onDone: onClose,
  });

  return (
    <Dialog
      drawer
      title={isFile ? "File" : "Picture"}
      onClose={onClose}
      onSubmit={() => save.mutate()}
      footer={
        <>
          <Button
            variant="danger"
            className="mr-auto"
            disabled={!data || data.usage.length > 0}
            onClick={async () => {
              if (
                await confirm({
                  title: "Delete this file?",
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
          <Button type="submit" variant="primary" busy={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <MediaPicture item={item} className="mb-3 h-64 w-full" />
      <p className="text-sm text-muted">
        {[
          item.width && `${item.width} by ${item.height} pixels`,
          item.size && fileSize(item.size),
          item.mimeType?.split("/")[1]?.toUpperCase(),
          date(item.createdAt),
        ]
          .filter(Boolean)
          .join(", ")}
      </p>
      <div className="my-4 flex flex-wrap gap-2">
        <Button
          small
          icon={Copy}
          onClick={() =>
            navigator.clipboard
              .writeText(item.url)
              .then(() => toast("Address copied"))
          }
        >
          Copy address
        </Button>
        <Button
          small
          icon={Replace}
          busy={replace.isPending}
          onClick={() => input.current?.click()}
        >
          Replace
        </Button>
        <input
          ref={input}
          type="file"
          hidden
          aria-label="New file"
          accept={isFile ? "application/pdf" : "image/*"}
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (
              file &&
              (await confirm({
                title: "Replace this file?",
                body: data?.usage.length
                  ? `The new one appears in ${plural(data.usage.length, "place")} at once. The old one is deleted.`
                  : "The old one is deleted.",
                confirm: "Replace",
                danger: true,
              }))
            ) {
              replace.mutate(file);
            }
          }}
        />
      </div>
      <div className="space-y-4">
        {!isFile && (
          <Input
            label="Description"
            hint="Say what the picture shows. Read out to people who cannot see it, and used by search engines."
            maxLength={300}
            value={form.alt}
            onChange={(event) => setForm({ ...form, alt: event.target.value })}
          />
        )}
        <Input
          label="File name"
          required
          maxLength={200}
          value={form.filename}
          onChange={(event) =>
            setForm({ ...form, filename: event.target.value })
          }
        />
        <FolderInputField
          value={form.folder}
          onChange={(folder) => setForm({ ...form, folder })}
        />
      </div>
      <h3 className="mt-6 mb-1">Used in</h3>
      {!data ? (
        <Skeleton className="h-6" />
      ) : data.usage.length ? (
        <ul>
          {data.usage.map((place) => (
            <li key={place}>{place}</li>
          ))}
        </ul>
      ) : (
        <Status value="neutral">Not used anywhere, safe to delete</Status>
      )}
    </Dialog>
  );
}
