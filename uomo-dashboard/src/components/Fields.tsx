import { useState, type ReactNode } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import clsx from "clsx";
import { toLocalInput } from "../lib/format";
import { ImageField } from "./MediaPicker";
import { ProductPicker } from "./ProductPicker";
import { RichText } from "./RichText";
import { Sortable } from "./Sortable";
import {
  Button,
  Checkbox,
  IconButton,
  Input,
  NumberInput,
  Select,
  Switch,
  Textarea,
  type Option,
} from "./ui";

export type Values = Record<string, unknown>;

/** A form described as data, shared by record drawers and homepage sections. */
export type FieldDef = {
  name: string;
  label: string;
  type?:
    | "text"
    | "email"
    | "url"
    | "color"
    | "textarea"
    | "number"
    | "money"
    | "switch"
    | "select"
    | "checks"
    | "image"
    | "datetime"
    | "products"
    | "html"
    | "list";
  hint?: string;
  required?: boolean;
  placeholder?: string;
  options?: Option[];
  /** Two of these sit side by side */
  half?: boolean;
  when?: (values: Values) => boolean;
  /** For lists */
  fields?: FieldDef[];
  itemLabel?: string;
  newItem?: Values;
  max?: number;
};

export function Fields({
  fields,
  values,
  onChange,
}: {
  fields: FieldDef[];
  values: Values;
  onChange: (values: Values) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-4">
      {fields
        .filter((field) => !field.when || field.when(values))
        .map((field) => (
          <div
            key={field.name}
            className={field.half ? "max-sm:col-span-2" : "col-span-2"}
          >
            <OneField
              field={field}
              value={values[field.name]}
              onChange={(value) => onChange({ ...values, [field.name]: value })}
            />
          </div>
        ))}
    </div>
  );
}

function OneField({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
}): ReactNode {
  const { label, hint, required, placeholder, options = [] } = field;
  const common = { label, hint, required };
  const text = String(value ?? "");
  switch (field.type) {
    case "textarea":
      return (
        <Textarea
          {...common}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "number":
    case "money":
      return (
        <NumberInput
          {...common}
          prefix={field.type === "money" ? "৳" : undefined}
          max={field.max}
          value={Number(value) || 0}
          onChange={onChange}
        />
      );
    case "switch":
      return (
        <Switch
          label={label}
          hint={hint}
          checked={Boolean(value)}
          onChange={onChange}
        />
      );
    case "select":
      return (
        <Select
          {...common}
          options={options}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "checks": {
      const chosen = (value as string[]) || [];
      return (
        <fieldset>
          <legend className="mb-1 text-sm font-medium">{label}</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {options.map((option) => (
              <Checkbox
                key={option.value}
                label={option.label}
                checked={chosen.includes(option.value)}
                onChange={() =>
                  onChange(
                    chosen.includes(option.value)
                      ? chosen.filter((item) => item !== option.value)
                      : [...chosen, option.value],
                  )
                }
              />
            ))}
          </div>
          {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
        </fieldset>
      );
    }
    case "image":
      return (
        <ImageField
          label={label}
          hint={hint}
          value={text}
          onChange={onChange}
        />
      );
    case "products":
      return (
        <ProductPicker
          label={label}
          hint={hint}
          max={field.max}
          value={(value as string[]) || []}
          onChange={onChange}
        />
      );
    case "html":
      return <RichText label={label} value={text} onChange={onChange} />;
    case "datetime":
      return (
        <Input
          {...common}
          type="datetime-local"
          value={toLocalInput(text)}
          onChange={(e) =>
            onChange(
              e.target.value ? new Date(e.target.value).toISOString() : "",
            )
          }
        />
      );
    case "list":
      return (
        <ListField
          field={field}
          value={(value as Values[]) || []}
          onChange={onChange}
        />
      );
    default:
      return (
        <Input
          {...common}
          // Links may be paths, which type="url" refuses
          type={field.type === "email" ? "email" : "text"}
          placeholder={
            placeholder || (field.type === "url" ? "/shop" : undefined)
          }
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}

let counter = 0;
const newKey = () => `item-${(counter += 1)}`;

function ListField({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: Values[];
  onChange: (value: Values[]) => void;
}) {
  const itemLabel = field.itemLabel || "item";
  const [keys, setKeys] = useState(() => value.map(newKey));
  const [open, setOpen] = useState<string | null>(null);
  // Undo or a reload can change the number of items from outside
  if (keys.length !== value.length) setKeys(value.map(newKey));
  const rows = value.map((item, index) => ({
    item,
    key: keys[index] || String(index),
  }));

  return (
    <div role="group" aria-label={field.label}>
      <p className="mb-1 text-sm font-medium">{field.label}</p>
      {rows.length > 0 && (
        <Sortable
          items={rows}
          getId={(row) => row.key}
          onChange={(next) => {
            setKeys(next.map((row) => row.key));
            onChange(next.map((row) => row.item));
          }}
          className="mb-2 overflow-hidden rounded border border-line"
        >
          {(row, handle, index) => {
            const isOpen = open === row.key;
            const title = String(
              row.item.title ||
                row.item.label ||
                row.item.name ||
                `${itemLabel} ${index + 1}`,
            );
            return (
              <div className="border-b border-line">
                <div className="flex items-center gap-1 px-1 py-1">
                  {handle}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : row.key)}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded px-2 py-1 text-left hover:bg-raised"
                  >
                    <span className="truncate first-letter:capitalize">
                      {title}
                    </span>
                    <ChevronDown
                      size={16}
                      aria-hidden
                      className={clsx(
                        "shrink-0 text-muted transition-transform",
                        isOpen && "rotate-180",
                      )}
                    />
                  </button>
                  <IconButton
                    icon={Trash2}
                    label={`Delete ${title}`}
                    onClick={() => {
                      setKeys(keys.filter((key) => key !== row.key));
                      onChange(value.filter((_, other) => other !== index));
                    }}
                  />
                </div>
                {isOpen && (
                  <div className="border-t border-line p-4">
                    <Fields
                      fields={field.fields || []}
                      values={row.item}
                      onChange={(next) =>
                        onChange(
                          value.map((item, other) =>
                            other === index ? next : item,
                          ),
                        )
                      }
                    />
                  </div>
                )}
              </div>
            );
          }}
        </Sortable>
      )}
      {(!field.max || value.length < field.max) && (
        <Button
          small
          icon={Plus}
          onClick={() => {
            const key = newKey();
            setKeys([...keys, key]);
            setOpen(key);
            onChange([...value, { ...field.newItem }]);
          }}
        >
          Add {itemLabel}
        </Button>
      )}
      {field.hint && <p className="mt-1 text-sm text-muted">{field.hint}</p>}
    </div>
  );
}
