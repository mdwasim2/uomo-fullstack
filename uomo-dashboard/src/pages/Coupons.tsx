import { CrudPage } from "../components/CrudPage";
import type { FieldDef } from "../components/Fields";
import { Status, Tag } from "../components/ui";
import { date, money } from "../lib/format";
import { useCategories } from "./Products";

type Coupon = {
  _id: string;
  code: string;
  description?: string;
  type: "percent" | "fixed" | "free_shipping";
  value: number;
  minSubtotal: number;
  maxDiscount: number;
  usageLimit: number;
  perCustomerLimit: number;
  usedCount: number;
  startsAt?: string;
  endsAt?: string;
  categories: string[];
  isActive: boolean;
};

const state = (coupon: Coupon): [value: string, text: string] => {
  const now = Date.now();
  if (!coupon.isActive) return ["draft", "Off"];
  if (coupon.endsAt && Date.parse(coupon.endsAt) < now)
    return ["ended", "Ended"];
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)
    return ["ended", "Used up"];
  if (coupon.startsAt && Date.parse(coupon.startsAt) > now) {
    return ["pending", `Starts ${date(coupon.startsAt)}`];
  }
  return ["active", "Active"];
};

const discount = (coupon: Coupon) =>
  coupon.type === "percent"
    ? `${coupon.value}% off`
    : coupon.type === "fixed"
      ? `${money(coupon.value)} off`
      : "Free delivery";

export default function Coupons() {
  const categories = useCategories();
  const fields: FieldDef[] = [
    {
      name: "code",
      label: "Code",
      required: true,
      placeholder: "EID25",
      hint: "What customers type at checkout",
    },
    { name: "description", label: "Note for staff", required: false },
    {
      name: "type",
      label: "Discount",
      type: "select",
      half: true,
      options: [
        { value: "percent", label: "Percentage" },
        { value: "fixed", label: "Fixed amount" },
        { value: "free_shipping", label: "Free delivery" },
      ],
    },
    {
      name: "value",
      label: "Percent off",
      type: "number",
      max: 100,
      half: true,
      required: true,
      when: (values) => values.type === "percent",
    },
    {
      name: "value",
      label: "Amount off",
      type: "money",
      half: true,
      required: true,
      when: (values) => values.type === "fixed",
    },
    {
      name: "minSubtotal",
      label: "Minimum spend",
      type: "money",
      half: true,
      hint: "Empty for none",
    },
    {
      name: "maxDiscount",
      label: "Largest discount",
      type: "money",
      half: true,
      hint: "Empty for no cap",
      when: (values) => values.type === "percent",
    },
    {
      name: "usageLimit",
      label: "Total uses",
      type: "number",
      half: true,
      hint: "Empty for unlimited",
    },
    {
      name: "perCustomerLimit",
      label: "Uses per customer",
      type: "number",
      half: true,
      hint: "Empty for unlimited",
    },
    { name: "startsAt", label: "Starts", type: "datetime", half: true },
    { name: "endsAt", label: "Ends", type: "datetime", half: true },
    {
      name: "categories",
      label: "Only for these categories",
      type: "checks",
      hint: "None selected means the whole cart",
      options: (categories.data || []).map(({ title }) => ({
        value: title,
        label: title,
      })),
    },
    { name: "isActive", label: "Active", type: "switch" },
  ];
  return (
    <CrudPage<Coupon>
      searchable
      title="Coupons"
      noun="coupon"
      url="/coupons"
      emptyText="Give customers a code for a discount or free delivery."
      newItem={{ type: "percent", isActive: true, categories: [] }}
      fields={fields}
      toForm={(row) => ({
        code: row.code,
        description: row.description || "",
        type: row.type,
        value: row.value,
        minSubtotal: row.minSubtotal,
        maxDiscount: row.maxDiscount,
        usageLimit: row.usageLimit,
        perCustomerLimit: row.perCustomerLimit,
        startsAt: row.startsAt || "",
        endsAt: row.endsAt || "",
        categories: row.categories || [],
        isActive: row.isActive,
      })}
      columns={[
        { key: "code", label: "Code", render: (row) => <Tag>{row.code}</Tag> },
        { key: "discount", label: "Discount", render: discount },
        {
          key: "minimum",
          label: "Minimum spend",
          render: (row) =>
            row.minSubtotal ? `From ${money(row.minSubtotal)}` : "–",
        },
        {
          key: "ends",
          label: "Ends",
          desktopOnly: true,
          render: (row) => date(row.endsAt) || "–",
        },
        {
          key: "used",
          label: "Used",
          render: (row) =>
            `${row.usedCount}${row.usageLimit ? ` of ${row.usageLimit}` : ""}`,
        },
        {
          key: "state",
          label: "Status",
          render: (row) => {
            const [value, text] = state(row);
            return <Status value={value}>{text}</Status>;
          },
        },
      ]}
    />
  );
}
