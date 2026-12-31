import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import {
  ArrowLeft,
  Copy,
  Eye,
  EyeOff,
  Monitor,
  Plus,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";
import { Dialog, useConfirm } from "../../components/Dialog";
import { Fields, type Values } from "../../components/Fields";
import { SaveBar } from "../../components/SaveBar";
import { Sortable } from "../../components/Sortable";
import {
  Button,
  Card,
  Empty,
  IconButton,
  LoadError,
  PageHeader,
  PageSkeleton,
  Status,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { ago, STORE_URL } from "../../lib/format";
import {
  useAction,
  useDebounced,
  useDraft,
  useLeaveGuard,
} from "../../lib/hooks";
import type { Section } from "../../lib/types";
import { useCategories } from "../Products";
import { SECTION_TYPES } from "./sections";

type Home = {
  sections: Section[];
  hasDraft: boolean;
  publishedAt: string | null;
};
const KEY = ["/cms/admin/home"];

const summary = (section: Section) => {
  const { settings } = section;
  if (settings.title) return String(settings.title);
  const list = (settings.slides || settings.items) as Values[] | undefined;
  const first = list?.find((item) => item.title)?.title;
  return first ? String(first) : SECTION_TYPES[section.type]?.hint || "";
};

export default function Homepage() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    queryFn: () => api.get<Home>("/cms/admin/home"),
    // A refetch while editing would fight with the draft
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    gcTime: 0,
  });
  const categories = useCategories();
  const confirm = useConfirm();
  const { draft, setDraft, isDirty, accept } = useDraft(query.data?.sections);
  const guard = useLeaveGuard(isDirty);
  const [openId, setOpenId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const store = (home: Home) => {
    accept(home.sections);
    client.setQueryData(KEY, home);
  };
  const body = { sections: draft };
  const saveDraft = useAction(
    () => api.put<Home>("/cms/admin/home/draft", body),
    {
      done: "Draft saved. Your store has not changed.",
      onDone: store,
    },
  );
  const publish = useAction(
    () => api.post<Home>("/cms/admin/home/publish", body),
    {
      done: "Published. Your store updates within a minute.",
      onDone: store,
    },
  );
  const discard = useAction(() => api.delete<Home>("/cms/admin/home/draft"), {
    done: "Draft discarded",
    onDone: (home) => {
      setOpenId(null);
      store(home);
    },
  });

  if (query.isError) {
    return (
      <LoadError
        message={errorMessage(query.error)}
        onRetry={() => query.refetch()}
      />
    );
  }
  if (!draft || !query.data) return <PageSkeleton />;

  const { hasDraft, publishedAt } = query.data;
  const open = draft.find((section) => section.id === openId);
  const type = open && SECTION_TYPES[open.type];
  const update = (id: string, changes: Partial<Section>) =>
    setDraft((current) =>
      current?.map((section) =>
        section.id === id ? { ...section, ...changes } : section,
      ),
    );
  const newId = (kind: string) => `${kind}-${crypto.randomUUID().slice(0, 8)}`;

  return (
    <>
      <PageHeader
        title="Homepage"
        description={
          hasDraft
            ? "You have a draft that is not published yet"
            : publishedAt
              ? `Published ${ago(publishedAt).toLowerCase()}`
              : "Showing your store's original homepage"
        }
        actions={
          <>
            {hasDraft && !isDirty && (
              <Button
                variant="danger"
                busy={discard.isPending}
                onClick={async () => {
                  if (
                    await confirm({
                      title: "Discard the draft?",
                      body: "The editor goes back to what your store shows now.",
                      confirm: "Discard draft",
                      danger: true,
                    })
                  ) {
                    discard.mutate();
                  }
                }}
              >
                Discard draft
              </Button>
            )}
            <Button
              disabled={!isDirty}
              busy={saveDraft.isPending}
              onClick={() => saveDraft.mutate()}
            >
              Save draft
            </Button>
            <Button
              variant="primary"
              disabled={!isDirty && !hasDraft}
              busy={publish.isPending}
              onClick={() => publish.mutate()}
            >
              Publish
            </Button>
          </>
        }
      />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Card
          flush
          className="xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto"
        >
          {open && type ? (
            <div>
              <div className="flex items-center gap-1 border-b border-line px-2 py-2">
                <IconButton
                  icon={ArrowLeft}
                  label="Back to all sections"
                  onClick={() => setOpenId(null)}
                />
                <h2 className="flex-1 text-base">{type.label}</h2>
                <IconButton
                  icon={Copy}
                  label="Duplicate section"
                  onClick={() => {
                    const copy = {
                      ...structuredClone(open),
                      id: newId(open.type),
                    };
                    const index = draft.indexOf(open);
                    setDraft([
                      ...draft.slice(0, index + 1),
                      copy,
                      ...draft.slice(index + 1),
                    ]);
                    setOpenId(copy.id);
                  }}
                />
                <IconButton
                  icon={Trash2}
                  label="Delete section"
                  onClick={async () => {
                    if (
                      await confirm({
                        title: "Delete this section?",
                        body: "Hide it instead if you may want it back.",
                        confirm: "Delete",
                        danger: true,
                      })
                    ) {
                      setDraft(draft.filter((section) => section !== open));
                      setOpenId(null);
                    }
                  }}
                />
              </div>
              <div className="p-5">
                <Fields
                  key={open.id}
                  fields={
                    typeof type.fields === "function"
                      ? type.fields(
                          (categories.data || []).map((item) => item.title),
                        )
                      : type.fields
                  }
                  values={open.settings}
                  onChange={(settings) => update(open.id, { settings })}
                />
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-5 pt-4 pb-3">
                <h2 className="text-base">Sections</h2>
                <Button small icon={Plus} onClick={() => setIsAdding(true)}>
                  Add section
                </Button>
              </div>
              {draft.length ? (
                <Sortable
                  items={draft}
                  getId={(section) => section.id}
                  onChange={setDraft}
                >
                  {(section, handle) => {
                    const info = SECTION_TYPES[section.type];
                    return (
                      <div
                        className={clsx(
                          "flex items-center gap-1 border-t border-line px-2 py-1.5",
                          !section.visible && "text-muted",
                        )}
                      >
                        {handle}
                        <button
                          type="button"
                          onClick={() => setOpenId(section.id)}
                          className="min-w-0 flex-1 rounded px-2 py-1 text-left hover:bg-raised"
                        >
                          <span className="block">
                            {info?.label || section.type}
                          </span>
                          <span className="block truncate text-sm text-muted">
                            {summary(section)}
                          </span>
                        </button>
                        {!section.visible && (
                          <Status value="draft">Hidden</Status>
                        )}
                        <IconButton
                          icon={section.visible ? Eye : EyeOff}
                          label={`${section.visible ? "Hide" : "Show"} ${info?.label || "section"}`}
                          onClick={() =>
                            update(section.id, { visible: !section.visible })
                          }
                        />
                      </div>
                    );
                  }}
                </Sortable>
              ) : (
                <Empty title="Your homepage is empty">
                  Add a section to start.
                </Empty>
              )}
            </>
          )}
        </Card>
        <Preview sections={draft} activeId={openId} />
      </div>
      {isAdding && (
        <Dialog wide title="Add a section" onClose={() => setIsAdding(false)}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {Object.entries(SECTION_TYPES).map(([key, item]) => (
              <li key={key}>
                <button
                  type="button"
                  className="flex w-full items-start gap-3 rounded-control border border-line p-3 text-left hover:border-line-strong hover:bg-raised"
                  onClick={() => {
                    const section: Section = {
                      id: newId(key),
                      type: key,
                      visible: true,
                      settings: structuredClone(item.initial),
                    };
                    setDraft([...draft, section]);
                    setOpenId(section.id);
                    setIsAdding(false);
                  }}
                >
                  <item.icon
                    size={20}
                    strokeWidth={1.5}
                    className="mt-0.5 shrink-0"
                    aria-hidden
                  />
                  <span>
                    <span className="block font-medium">{item.label}</span>
                    <span className="block text-sm text-muted">
                      {item.hint}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Dialog>
      )}
      <SaveBar
        guard={guard}
        isDirty={isDirty}
        isSaving={saveDraft.isPending}
        onSave={() => saveDraft.mutate()}
        onReset={() => {
          setOpenId(null);
          setDraft(query.data.sections);
        }}
        label="Save draft"
      />
    </>
  );
}

const DEVICES = [
  { key: "desktop", label: "Computer", icon: Monitor, width: 1280 },
  { key: "tablet", label: "Tablet", icon: Tablet, width: 768 },
  { key: "phone", label: "Phone", icon: Smartphone, width: 390 },
];

/** The real storefront in a frame, drawing the sections as they are edited. */
function Preview({
  sections,
  activeId,
}: {
  sections: Section[];
  activeId: string | null;
}) {
  const [device, setDevice] = useState(DEVICES[0]);
  const [scale, setScale] = useState(1);
  const [isReady, setIsReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const settled = useDebounced(sections, 500);
  const { data, isError, error } = useQuery({
    queryKey: ["/cms/preview", settled],
    queryFn: () =>
      api.post<{ sections: unknown[] }>("/cms/admin/home/preview", {
        sections: settled,
      }),
    placeholderData: (previous) => previous,
    gcTime: 0,
  });

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (
        event.origin === new URL(STORE_URL).origin &&
        event.data?.type === "uomo:ready"
      ) {
        setIsReady(true);
      }
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  useEffect(() => {
    if (!isReady || !data) return;
    frame.current?.contentWindow?.postMessage(
      { type: "uomo:preview", sections: data.sections, activeId },
      new URL(STORE_URL).origin,
    );
  }, [isReady, data, activeId]);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const fit = () => setScale(Math.min(1, node.clientWidth / device.width));
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    fit();
    return () => observer.disconnect();
  }, [device]);

  const height = 760;
  return (
    <Card
      title="Preview"
      flush
      actions={
        <div role="group" aria-label="Preview size" className="flex">
          {DEVICES.map((item) => (
            <IconButton
              key={item.key}
              icon={item.icon}
              label={item.label}
              aria-pressed={item === device}
              className={item === device ? "bg-raised !text-ink" : ""}
              onClick={() => setDevice(item)}
            />
          ))}
        </div>
      }
    >
      {isError && (
        <p
          role="alert"
          className="mx-5 mb-3 rounded-control bg-warn-soft px-3 py-2 text-warn"
        >
          The preview shows your last valid version. {errorMessage(error)}
        </p>
      )}
      <div
        ref={box}
        className="relative overflow-hidden border-t border-line bg-raised"
        style={{ height }}
      >
        <iframe
          ref={frame}
          title="Homepage preview"
          src={`${STORE_URL}/preview/home`}
          className="absolute top-0 left-1/2 origin-top border-0 bg-white"
          style={{
            width: device.width,
            height: height / scale,
            transform: `translateX(-50%) scale(${scale})`,
          }}
        />
        {!isReady && (
          <p className="absolute inset-x-0 top-1/3 text-center text-ink-2">
            Opening your store at {STORE_URL.replace(/^https?:\/\//, "")}
          </p>
        )}
      </div>
    </Card>
  );
}
