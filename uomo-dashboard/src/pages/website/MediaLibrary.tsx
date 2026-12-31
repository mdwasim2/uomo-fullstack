import { useState } from "react";
import { Copy } from "lucide-react";
import { SearchBox, Toolbar } from "../../components/DataTable";
import { Dialog, useConfirm } from "../../components/Dialog";
import { UploadButton, useUpload } from "../../components/MediaPicker";
import { toast } from "../../components/toast";
import {
  Button,
  Card,
  Empty,
  Input,
  LoadError,
  PageHeader,
  Skeleton,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { date } from "../../lib/format";
import { useAction, useItem, useList, useListState } from "../../lib/hooks";
import type { Media } from "../../lib/types";

export default function MediaLibrary() {
  const { values, set, page } = useListState();
  const query = useList<Media>("/media", {
    search: values.search,
    page,
    limit: 48,
  });
  const [open, setOpen] = useState<Media | null>(null);
  const upload = useUpload();
  const data = query.data;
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
        description="JPG, PNG, WebP, GIF or AVIF, up to 8 MB each. You can also drop files on this page."
        actions={<UploadButton />}
      />
      <Card flush>
        <Toolbar>
          <SearchBox
            label="Search images"
            value={values.search || ""}
            onChange={(search) => set({ search })}
          />
        </Toolbar>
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
                <li key={item._id}>
                  <button
                    type="button"
                    className="block w-full text-left"
                    onClick={() => setOpen(item)}
                  >
                    <img
                      src={item.url}
                      alt={item.alt || ""}
                      loading="lazy"
                      className="aspect-square w-full rounded border border-line bg-raised object-contain"
                    />
                    <span className="mt-1 block truncate text-sm">
                      {item.filename}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {data.total > data.limit && (
              <div className="flex justify-center gap-2 border-t border-line p-4">
                <Button
                  disabled={page <= 1}
                  onClick={() => set({ page: String(page - 1) })}
                >
                  Newer
                </Button>
                <Button
                  disabled={page * data.limit >= data.total}
                  onClick={() => set({ page: String(page + 1) })}
                >
                  Older
                </Button>
              </div>
            )}
          </>
        ) : (
          <Empty title={values.search ? "No images match" : "No images yet"}>
            {values.search
              ? "Try another file name."
              : "Images you upload here or while editing are kept in one place."}
          </Empty>
        )}
      </Card>
      {open && <MediaDrawer item={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function MediaDrawer({ item, onClose }: { item: Media; onClose: () => void }) {
  const [alt, setAlt] = useState(item.alt || "");
  const confirm = useConfirm();
  const { data } = useItem<{ usage: string[] }>(`/media/${item._id}/usage`);
  const save = useAction(() => api.put(`/media/${item._id}`, { alt }), {
    refresh: ["/media"],
    done: "Description saved",
    onDone: onClose,
  });
  const remove = useAction(() => api.delete(`/media/${item._id}`), {
    refresh: ["/media"],
    done: "Image deleted",
    onDone: onClose,
  });
  return (
    <Dialog
      drawer
      title="Image"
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
                  title: "Delete this image?",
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
      <img
        src={item.url}
        alt=""
        className="mb-4 max-h-72 w-full rounded border border-line bg-raised object-contain"
      />
      <p className="break-words">{item.filename}</p>
      <p className="mb-4 text-sm text-muted">
        {[
          item.size && `${Math.max(1, Math.round(item.size / 1024))} KB`,
          date(item.createdAt),
        ]
          .filter(Boolean)
          .join(", ")}
      </p>
      <Input
        label="Description"
        hint="Helps your team find it"
        maxLength={300}
        value={alt}
        onChange={(event) => setAlt(event.target.value)}
      />
      <Button
        small
        icon={Copy}
        className="mt-3"
        onClick={() =>
          navigator.clipboard
            .writeText(item.url)
            .then(() => toast("Address copied"))
        }
      >
        Copy address
      </Button>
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
        <p className="text-ink-2">Not used anywhere, safe to delete</p>
      )}
    </Dialog>
  );
}
