import { useState } from "react";
import clsx from "clsx";
import { ArrowLeft, Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { Dialog, useConfirm } from "../../components/Dialog";
import { Fields, type Values } from "../../components/Fields";
import { Sortable } from "../../components/Sortable";
import { Button, IconButton, Status } from "../../components/ui";
import type { Section } from "../../lib/types";
import { useCategories } from "../Products";
import { SECTION_TYPES } from "./sections";

const summary = (section: Section) => {
  const { settings } = section;
  if (settings.title) return String(settings.title);
  const list = (settings.slides || settings.items) as Values[] | undefined;
  const first = list?.find((item) => item.title)?.title;
  return first ? String(first) : SECTION_TYPES[section.type]?.hint || "";
};

const newId = (kind: string) => `${kind}-${crypto.randomUUID().slice(0, 8)}`;

/** The list of sections on a page, and the form of the one that is open. */
export function SectionsEditor({
  sections,
  onChange,
  openId,
  setOpenId,
  emptyText,
}: {
  sections: Section[];
  onChange: (sections: Section[]) => void;
  openId: string | null;
  setOpenId: (id: string | null) => void;
  emptyText: string;
}) {
  const categories = useCategories();
  const confirm = useConfirm();
  const [isAdding, setIsAdding] = useState(false);
  const open = sections.find((section) => section.id === openId);
  const type = open && SECTION_TYPES[open.type];
  const update = (id: string, changes: Partial<Section>) =>
    onChange(
      sections.map((section) =>
        section.id === id ? { ...section, ...changes } : section,
      ),
    );

  return (
    <>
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
                const index = sections.indexOf(open);
                onChange([
                  ...sections.slice(0, index + 1),
                  copy,
                  ...sections.slice(index + 1),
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
                  onChange(sections.filter((section) => section !== open));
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
                  ? type.fields(categories.data || [])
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
          {sections.length ? (
            <Sortable
              items={sections}
              getId={(section) => section.id}
              onChange={onChange}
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
                      <Status value="sections">Hidden</Status>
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
            <p className="border-t border-line px-5 py-8 text-center text-ink-2">
              {emptyText}
            </p>
          )}
        </>
      )}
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
                    onChange([...sections, section]);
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
    </>
  );
}
