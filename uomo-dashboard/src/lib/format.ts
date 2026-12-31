export const money = (value = 0) =>
  `৳${value.toLocaleString("en-US", { maximumFractionDigits: value % 1 ? 2 : 0 })}`;

export const number = (value = 0) => value.toLocaleString("en-US");

const parse = (value?: string | Date | null) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
};

export const date = (value?: string | Date | null) =>
  parse(value)?.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }) ?? "";

export const dateTime = (value?: string | Date | null) =>
  parse(value)?.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }) ?? "";

/** "5 min ago" for today, a date for anything older than a week. */
export const ago = (value?: string) => {
  const then = parse(value);
  if (!then) return "";
  const minutes = Math.round((Date.now() - then.getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h ago`;
  if (minutes < 60 * 24 * 7) return `${Math.round(minutes / 1440)} d ago`;
  return date(then);
};

/** For <input type="datetime-local">, in the browser's own time zone. */
export const toLocalInput = (value?: string | null) => {
  const parsed = parse(value);
  if (!parsed) return "";
  return new Date(parsed.getTime() - parsed.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

export const fileSize = (bytes = 0) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${number(count)} ${count === 1 ? one : many}`;

export const orderNumber = (id: string) => id.slice(-8).toUpperCase();

export const customerName = (order: {
  billingAddress?: { firstName?: string; lastName?: string };
}) =>
  [order.billingAddress?.firstName, order.billingAddress?.lastName]
    .filter(Boolean)
    .join(" ") || "Guest";

export const PAYMENT_METHODS: Record<string, string> = {
  cod: "Cash on delivery",
  bank: "Bank transfer",
  bkash: "bKash",
  nagad: "Nagad",
  sslcommerz: "SSLCommerz",
  card: "Card",
  check: "Cheque",
  paypal: "PayPal",
  other: "Other",
};

const LABELS: Record<string, string> = {
  partially_refunded: "Partly refunded",
  free_shipping: "Free delivery",
  wrong_size: "Wrong size",
  not_as_described: "Not as described",
  wrong_item: "Wrong item",
  changed_mind: "Changed mind",
};
export const label = (value = "") =>
  LABELS[value] || value.charAt(0).toUpperCase() + value.slice(1);

export const STORE_URL = (
  import.meta.env.VITE_STOREFRONT_URL || "http://localhost:3000"
).replace(/\/$/, "");
