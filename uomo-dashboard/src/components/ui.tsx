import {
  useId,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { Link } from "react-router";
import clsx from "clsx";
import { LoaderCircle, type LucideIcon } from "lucide-react";
import { label as readable } from "../lib/format";

type Variant = "primary" | "secondary" | "quiet" | "danger";

const BUTTON: Record<Variant, string> = {
  primary: "bg-ink text-on-ink hover:bg-ink/85",
  secondary: "border border-line-strong/60 bg-surface hover:bg-raised",
  quiet: "text-ink-2 hover:bg-raised hover:text-ink",
  danger: "border border-bad/40 bg-surface text-bad hover:bg-bad-soft",
};

const buttonClass = (variant: Variant, small?: boolean, className?: string) =>
  clsx(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-colors disabled:opacity-50",
    small ? "h-8 px-3 text-sm" : "h-10 px-4",
    BUTTON[variant],
    className,
  );

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  small?: boolean;
  icon?: LucideIcon;
  busy?: boolean;
};

export function Button({
  variant = "secondary",
  small,
  icon: Icon,
  busy,
  className,
  children,
  type = "button",
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={buttonClass(variant, small, className)}
      {...rest}
    >
      {busy ? (
        <LoaderCircle
          size={16}
          className="motion-safe:animate-spin"
          aria-hidden
        />
      ) : (
        Icon && <Icon size={16} strokeWidth={1.75} aria-hidden />
      )}
      {children}
    </button>
  );
}

export function ButtonLink({
  to,
  variant = "secondary",
  small,
  icon: Icon,
  children,
  external,
}: {
  to: string;
  variant?: Variant;
  small?: boolean;
  icon?: LucideIcon;
  children: ReactNode;
  external?: boolean;
}) {
  const content = (
    <>
      {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden />}
      {children}
    </>
  );
  return external ? (
    <a
      href={to}
      target="_blank"
      rel="noreferrer"
      className={buttonClass(variant, small)}
    >
      {content}
    </a>
  ) : (
    <Link to={to} className={buttonClass(variant, small)}>
      {content}
    </Link>
  );
}

/** A button that is only an icon; the label is read out and shown on hover. */
export function IconButton({
  icon: Icon,
  label,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-control text-ink-2 transition-colors hover:bg-raised hover:text-ink disabled:opacity-40",
        className,
      )}
      {...rest}
    >
      <Icon size={18} strokeWidth={1.5} aria-hidden />
    </button>
  );
}

type FieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
};

export function Field({
  label,
  hint,
  error,
  required,
  className,
  children,
}: FieldProps & {
  children: (props: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
    required?: boolean;
  }) => ReactNode;
}) {
  const id = useId();
  const note = error || hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {!required && required !== undefined && (
          <span className="font-normal text-muted"> (optional)</span>
        )}
      </label>
      {children({
        id,
        "aria-describedby": note ? `${id}-note` : undefined,
        "aria-invalid": error ? true : undefined,
        required,
      })}
      {note && (
        <p
          id={`${id}-note`}
          className={clsx(
            "mt-1 text-sm leading-5",
            error ? "text-bad" : "text-muted",
          )}
        >
          {note}
        </p>
      )}
    </div>
  );
}

export function Input({
  label,
  hint,
  error,
  required,
  className,
  ...rest
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field {...{ label, hint, error, required, className }}>
      {(props) => <input className="control" {...rest} {...props} />}
    </Field>
  );
}

export function NumberInput({
  value,
  onChange,
  prefix,
  ...rest
}: FieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
    value: number | undefined;
    onChange: (value: number) => void;
    prefix?: string;
  }) {
  const { label, hint, error, required, className, ...input } = rest;
  return (
    <Field {...{ label, hint, error, required, className }}>
      {(props) => (
        <span className="relative block">
          {prefix && (
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
              {prefix}
            </span>
          )}
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            {...input}
            {...props}
            className={clsx("control tabular-nums", prefix && "pl-7")}
            // An empty box is easier to type in than one holding 0
            value={value || (value === 0 && rest.required ? 0 : "")}
            onChange={(event) => onChange(Number(event.target.value))}
            onWheel={(event) => event.currentTarget.blur()}
          />
        </span>
      )}
    </Field>
  );
}

export function Textarea({
  label,
  hint,
  error,
  required,
  className,
  ...rest
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field {...{ label, hint, error, required, className }}>
      {(props) => (
        <textarea className="control" rows={3} {...rest} {...props} />
      )}
    </Field>
  );
}

export type Option = { value: string; label: string };

export function Select({
  label,
  hint,
  error,
  required,
  className,
  options,
  ...rest
}: FieldProps &
  SelectHTMLAttributes<HTMLSelectElement> & { options: Option[] }) {
  return (
    <Field {...{ label, hint, error, required, className }}>
      {(props) => (
        <select className="control" {...rest} {...props}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function Checkbox({
  label,
  hideLabel,
  indeterminate,
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  hideLabel?: boolean;
  indeterminate?: boolean;
}) {
  return (
    <label className={clsx("inline-flex items-start gap-2", className)}>
      <input
        type="checkbox"
        className="mt-1 size-4 shrink-0 accent-ink"
        ref={(node) => {
          if (node) node.indeterminate = Boolean(indeterminate);
        }}
        {...rest}
      />
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
    </label>
  );
}

export function Switch({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id}>
        <span className="block text-sm font-medium">{label}</span>
        {hint && (
          <span className="block text-sm leading-5 text-muted">{hint}</span>
        )}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={clsx(
          "relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition-colors disabled:opacity-50",
          checked ? "bg-ink" : "bg-line-strong",
        )}
      >
        <span
          className={clsx(
            "absolute top-1 left-1 size-4 rounded-full bg-surface transition-transform",
            checked && "translate-x-4",
          )}
        />
      </button>
    </div>
  );
}

type Tone = "neutral" | "good" | "warn" | "bad";
const TONES: Record<string, Tone> = {
  pending: "warn",
  requested: "warn",
  new: "warn",
  low: "warn",
  paid: "good",
  delivered: "good",
  published: "good",
  approved: "good",
  active: "good",
  refunded: "neutral",
  failed: "bad",
  cancelled: "bad",
  rejected: "bad",
  blocked: "bad",
  out: "bad",
};
const TONE_CLASS: Record<Tone, string> = {
  neutral: "bg-raised text-ink-2",
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
};

export function Status({
  value,
  children,
}: {
  value: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex h-6 items-center rounded px-2 text-[13px] font-medium whitespace-nowrap",
        TONE_CLASS[TONES[value] || "neutral"],
      )}
    >
      {children || readable(value)}
    </span>
  );
}

export const Tag = ({ children }: { children: ReactNode }) => (
  <span className="hangtag">{children}</span>
);

export function Card({
  title,
  description,
  actions,
  flush,
  className,
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Content runs to the edges, for tables and lists */
  flush?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section
      className={clsx("rounded-card border border-line bg-surface", className)}
    >
      {title && (
        <header
          className={clsx(
            "flex flex-wrap justify-between gap-x-4 gap-y-2 px-5 pt-4 pb-3",
            description ? "items-start" : "items-center",
          )}
        >
          <div className="min-w-0">
            <h2 className="text-base">{title}</h2>
            {description && (
              <p className="text-sm leading-5 text-muted">{description}</p>
            )}
          </div>
          {actions}
        </header>
      )}
      <div className={clsx(!flush && "px-5 pb-5", !title && !flush && "pt-5")}>
        {children}
      </div>
    </section>
  );
}

export function PageHeader({
  title,
  description,
  back,
  actions,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  back?: { to: string; label: string };
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-6">
      {typeof title === "string" && <title>{`${title} | Uomo admin`}</title>}
      {back && (
        <Link
          to={back.to}
          className="mb-1 inline-block text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-3 text-2xl leading-8">
            {title}
          </h1>
          {description && (
            <p className="mt-1 max-w-2xl text-ink-2">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
      {children}
    </header>
  );
}

export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <p className="text-base font-medium">{title}</p>
      {children && <p className="mt-1 max-w-sm text-ink-2">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert">
      <Empty
        title="This did not load"
        action={onRetry && <Button onClick={onRetry}>Try again</Button>}
      >
        {message}
      </Empty>
    </div>
  );
}

export const Skeleton = ({ className }: { className?: string }) => (
  <div
    aria-hidden
    className={clsx("rounded bg-raised motion-safe:animate-pulse", className)}
  />
);

export function PageSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Loading
      </span>
      <Skeleton className="mb-6 h-8 w-56" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

export function Tabs({
  items,
  value,
  onChange,
  label,
}: {
  items: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-1 overflow-x-auto border-b border-line px-3"
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={item.value === value}
          onClick={() => onChange(item.value)}
          className={clsx(
            "-mb-px h-11 shrink-0 border-b-2 px-2 transition-colors",
            item.value === value
              ? "border-accent font-medium"
              : "border-transparent text-ink-2 hover:text-ink",
          )}
        >
          {item.label}
          {item.count !== undefined && (
            <span className="ml-1.5 text-sm text-muted tabular-nums">
              {item.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Thumb({
  src,
  size = 40,
  alt = "",
}: {
  src?: string;
  size?: number;
  alt?: string;
}) {
  return src ? (
    <img
      src={thumbUrl(src, size * 2)}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      className="shrink-0 rounded bg-raised object-cover"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-hidden
      className="shrink-0 rounded bg-raised"
      style={{ width: size, height: size }}
    />
  );
}

/** Cloudinary resizes on request, which keeps long lists light. */
const thumbUrl = (src: string, width: number) =>
  src.includes("res.cloudinary.com") && src.includes("/upload/")
    ? src.replace(
        "/upload/",
        `/upload/c_fill,w_${width},h_${width},q_auto,f_auto/`,
      )
    : src;

/** For people who may edit but not publish. */
export const PublishNote = ({
  show,
  isLive,
}: {
  show: boolean;
  isLive: boolean;
}) =>
  show && (
    <p className="mb-4 rounded-control bg-warn-soft px-3 py-2 text-warn">
      {isLive
        ? "This is on your website. Someone who may publish has to change it."
        : "Saved as hidden until someone who may publish turns it on."}
    </p>
  );
