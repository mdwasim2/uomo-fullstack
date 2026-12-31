import { useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import clsx from "clsx";
import { api, errorMessage } from "../lib/api";
import { useAction, useList } from "../lib/hooks";
import type { Media } from "../lib/types";
import { Filter, SearchBox } from "./DataTable";
import { Dialog } from "./Dialog";
import { Sortable } from "./Sortable";
import { Button, Empty, LoadError, Skeleton, Thumb } from "./ui";

const IMAGES = "image/jpeg,image/png,image/webp,image/gif,image/avif";
const FILES = `${IMAGES},application/pdf`;

export const useUpload = (onDone?: (items: Media[]) => void, folder?: string) =>
  useAction(
    async (files: File[]) => {
      const form = new FormData();
      files.forEach((file) => form.append("files", file));
      if (folder) form.append("folder", folder);
      return (await api.post<{ items: Media[] }>("/media", form)).items;
    },
    {
      refresh: ["/media"],
      onDone,
      done: (items) =>
        items.length === 1 ? "File uploaded" : `${items.length} files uploaded`,
    },
  );

export const folderLabel = (name = "") =>
  !name || name === "library" ? "Library" : name;

export const useFolders = () => {
  const { data } = useList<{ name: string; count: number }>("/media/folders");
  return (data?.items || []).map((item) => ({
    value: item.name,
    label: `${folderLabel(item.name)} (${item.count})`,
  }));
};

export function UploadButton({
  onUploaded,
  multiple = true,
  folder,
  allowFiles,
}: {
  onUploaded?: (items: Media[]) => void;
  multiple?: boolean;
  folder?: string;
  /** PDFs too, not only pictures */
  allowFiles?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useUpload(onUploaded, folder);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={allowFiles ? FILES : IMAGES}
        multiple={multiple}
        hidden
        onChange={(event) => {
          const files = [...(event.target.files || [])];
          event.target.value = "";
          if (files.length) upload.mutate(files);
        }}
      />
      <Button
        icon={Upload}
        busy={upload.isPending}
        onClick={() => input.current?.click()}
      >
        Upload
      </Button>
    </>
  );
}

export function MediaDialog({
  multiple,
  onPick,
  onClose,
}: {
  multiple?: boolean;
  onPick: (urls: string[]) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(48);
  const [folder, setFolder] = useState("");
  const folders = useFolders();
  const [picked, setPicked] = useState<string[]>([]);
  const query = useList<Media>("/media", {
    search,
    limit,
    folder,
    kind: "image",
  });
  const choose = (url: string) =>
    setPicked((current) =>
      current.includes(url)
        ? current.filter((item) => item !== url)
        : multiple
          ? [...current, url]
          : [url],
    );

  return (
    <Dialog
      wide
      title={multiple ? "Choose images" : "Choose an image"}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            disabled={!picked.length}
            onClick={() => {
              onPick(picked);
              onClose();
            }}
          >
            {picked.length > 1 ? `Use ${picked.length} images` : "Use image"}
          </Button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap justify-between gap-2">
        <span className="flex flex-wrap gap-2">
          <SearchBox
            label="Search images"
            value={search}
            onChange={setSearch}
          />
          {folders.length > 1 && (
            <Filter
              label="All folders"
              options={folders}
              value={folder}
              onChange={setFolder}
            />
          )}
        </span>
        <UploadButton
          multiple={multiple}
          folder={folder}
          onUploaded={(items) =>
            setPicked((current) => [
              ...(multiple ? current : []),
              ...items.map((item) => item.url),
            ])
          }
        />
      </div>
      {query.isError ? (
        <LoadError
          message={errorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : !query.data ? (
        <Skeleton className="h-64" />
      ) : query.data.items.length ? (
        <>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">
            {query.data.items.map((item) => (
              <li key={item._id}>
                <button
                  type="button"
                  aria-pressed={picked.includes(item.url)}
                  aria-label={item.alt || item.filename}
                  title={item.filename}
                  onClick={() => choose(item.url)}
                  className={clsx(
                    "block w-full overflow-hidden rounded border-2 bg-raised",
                    picked.includes(item.url)
                      ? "border-accent"
                      : "border-transparent",
                  )}
                >
                  <img
                    src={item.url}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full object-contain"
                  />
                </button>
              </li>
            ))}
          </ul>
          {query.data.total > query.data.items.length && limit < 200 && (
            <div className="mt-4 text-center">
              <Button onClick={() => setLimit((value) => value + 48)}>
                Show more
              </Button>
            </div>
          )}
        </>
      ) : (
        <Empty title={search ? "No images match" : "No images yet"}>
          {search
            ? "Try another file name."
            : "Upload the first one to use it here."}
        </Empty>
      )}
    </Dialog>
  );
}

/** One image, chosen from the library or uploaded. */
export function ImageField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1 text-sm font-medium">{label}</p>
      <div className="flex items-center gap-3">
        {value ? (
          <img
            src={value}
            alt=""
            className="h-16 max-w-40 rounded border border-line bg-raised object-contain"
          />
        ) : (
          <span className="flex size-16 items-center justify-center rounded border border-dashed border-line-strong text-muted">
            <ImagePlus size={18} strokeWidth={1.5} aria-hidden />
          </span>
        )}
        <Button small onClick={() => setIsOpen(true)}>
          {value ? "Change" : "Choose image"}
        </Button>
        {value && (
          <Button small variant="quiet" onClick={() => onChange("")}>
            Remove
          </Button>
        )}
      </div>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      {isOpen && (
        <MediaDialog
          onClose={() => setIsOpen(false)}
          onPick={([url]) => onChange(url)}
        />
      )}
    </div>
  );
}

/** Several images in order; the first is the main one. */
export function ImagesField({
  value,
  onChange,
  max = 20,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const add = (urls: string[]) =>
    onChange([...new Set([...value, ...urls])].slice(0, max));
  const upload = useUpload((items) => add(items.map((item) => item.url)));

  return (
    <div
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        const files = [...event.dataTransfer.files];
        if (!files.length) return;
        event.preventDefault();
        setIsOver(false);
        upload.mutate(files);
      }}
    >
      {value.length > 0 && (
        <Sortable
          grid
          items={value}
          getId={(url) => url}
          onChange={onChange}
          className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-5"
        >
          {(url, handle, index) => (
            <div className="relative overflow-hidden rounded border border-line">
              <img
                src={url}
                alt=""
                className="aspect-square w-full bg-raised object-cover"
              />
              <div className="flex items-center justify-between">
                {handle}
                {index === 0 && (
                  <span className="text-sm text-ink-2">Main</span>
                )}
                <button
                  type="button"
                  aria-label="Remove image"
                  className="flex size-8 items-center justify-center rounded text-muted hover:bg-raised hover:text-ink"
                  onClick={() => onChange(value.filter((item) => item !== url))}
                >
                  <X size={16} aria-hidden />
                </button>
              </div>
            </div>
          )}
        </Sortable>
      )}
      <div
        className={clsx(
          "flex flex-wrap items-center justify-center gap-3 rounded border border-dashed px-4 py-5 text-ink-2",
          isOver ? "border-ink bg-raised" : "border-line-strong",
        )}
      >
        <Button small busy={upload.isPending} onClick={() => setIsOpen(true)}>
          Choose images
        </Button>
        or drop files here
      </div>
      {isOpen && (
        <MediaDialog multiple onClose={() => setIsOpen(false)} onPick={add} />
      )}
    </div>
  );
}

export { Thumb };
