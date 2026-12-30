import { useState } from "react";
import { useSearchParams } from "react-router";
import { ImageField } from "../../components/MediaPicker";
import { SaveBar } from "../../components/SaveBar";
import { Sortable } from "../../components/Sortable";
import {
  Button,
  Card,
  Input,
  LoadError,
  NumberInput,
  PageHeader,
  PageSkeleton,
  Switch,
  Tabs,
  Textarea,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { STORE_URL } from "../../lib/format";
import { useAction, useItem } from "../../lib/hooks";
import { useSettings } from "../../lib/settings";
import type { Settings as All } from "../../lib/types";

const TABS = [
  { value: "store", label: "Store" },
  { value: "checkout", label: "Checkout and payments" },
  { value: "shipping", label: "Shipping" },
  { value: "seo", label: "Search engines" },
];

export default function Settings() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "store";
  return (
    <>
      <PageHeader title="Settings" />
      <div className="mb-5">
        <Tabs
          label="Settings"
          items={TABS}
          value={tab}
          onChange={(value) => setParams({ tab: value })}
        />
      </div>
      <div className="max-w-3xl">
        {tab === "shipping" ? <Shipping /> : <Groups key={tab} tab={tab} />}
      </div>
    </>
  );
}

function Groups({ tab }: { tab: string }) {
  const { can } = useAuth();
  const { draft, setGroup, query, save, isDirty, reset, guard } = useSettings(
    tab === "checkout"
      ? ["checkout"]
      : tab === "seo"
        ? ["seo"]
        : can("content.manage")
          ? ["store", "social"]
          : ["store"],
  );
  if (query.isError) return <LoadError message={errorMessage(query.error)} />;
  if (!draft) return <PageSkeleton />;
  return (
    <>
      <div className="space-y-5">
        {tab === "store" && <StoreGroup value={draft} setGroup={setGroup} />}
        {tab === "checkout" && (
          <CheckoutGroup
            value={draft.checkout}
            onChange={(changes) => setGroup("checkout", changes)}
          />
        )}
        {tab === "seo" && (
          <SeoGroup
            value={draft.seo}
            onChange={(changes) => setGroup("seo", changes)}
          />
        )}
      </div>
      <SaveBar
        guard={guard}
        isDirty={isDirty}
        isSaving={save.isPending}
        onSave={() => save.mutate()}
        onReset={reset}
      />
    </>
  );
}

const SOCIAL = {
  facebook: "Facebook",
  instagram: "Instagram",
  x: "X",
  youtube: "YouTube",
  tiktok: "TikTok",
  pinterest: "Pinterest",
};

function StoreGroup({
  value: { store, social },
  setGroup,
}: {
  value: Partial<All>;
  setGroup: (key: "store" | "social", changes: Record<string, string>) => void;
}) {
  if (!store) return null;
  const bind = (name: keyof All["store"]) => ({
    value: store[name],
    onChange: (event: { target: { value: string } }) =>
      setGroup("store", { [name]: event.target.value }),
  });
  return (
    <>
      <Card
        title="Contact details"
        description="Shown in the footer and on the contact page. Empty ones are left out."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Store name" required {...bind("name")} />
          <Input label="Phone" type="tel" {...bind("phone")} />
          <Input label="Email" type="email" {...bind("email")} />
          <Input label="Opening hours" {...bind("hours")} />
          <Textarea
            label="Address"
            className="sm:col-span-2"
            rows={2}
            {...bind("address")}
          />
        </div>
      </Card>
      {social && (
        <Card
          title="Social pages"
          description="Only the ones you fill in are shown"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.entries(SOCIAL).map(([key, name]) => (
              <Input
                key={key}
                label={name}
                type="url"
                placeholder="https://"
                value={social[key] || ""}
                onChange={(event) =>
                  setGroup("social", { [key]: event.target.value })
                }
              />
            ))}
          </div>
        </Card>
      )}
    </>
  );
}

function CheckoutGroup({
  value,
  onChange,
}: {
  value: All["checkout"];
  onChange: (changes: Partial<All["checkout"]>) => void;
}) {
  const edit = (
    key: string,
    changes: Partial<All["checkout"]["payments"][number]>,
  ) =>
    onChange({
      payments: value.payments.map((item) =>
        item.key === key ? { ...item, ...changes } : item,
      ),
    });
  return (
    <>
      <Card
        title="Payment methods"
        description="Drag to change the order at checkout"
        flush
      >
        <Sortable
          items={value.payments}
          getId={(item) => item.key}
          onChange={(payments) => onChange({ payments })}
        >
          {(item, handle) => (
            <div className="border-t border-line py-3 pr-5 pl-3">
              <div className="flex items-center gap-2">
                {handle}
                <div className="flex-1">
                  <Switch
                    label={item.label || item.key}
                    hint={
                      item.key === "sslcommerz"
                        ? "Needs your SSLCommerz store ID and password on the server"
                        : undefined
                    }
                    checked={item.enabled}
                    onChange={(enabled) => edit(item.key, { enabled })}
                  />
                </div>
              </div>
              {item.enabled && (
                <div className="mt-3 space-y-3 pl-10">
                  <Input
                    label="Name at checkout"
                    value={item.label}
                    onChange={(event) =>
                      edit(item.key, { label: event.target.value })
                    }
                  />
                  <Textarea
                    label="Instructions"
                    rows={2}
                    hint={
                      ["bank", "bkash", "nagad"].includes(item.key)
                        ? "Include the account number customers should send money to"
                        : undefined
                    }
                    value={item.instructions}
                    onChange={(event) =>
                      edit(item.key, { instructions: event.target.value })
                    }
                  />
                </div>
              )}
            </div>
          )}
        </Sortable>
      </Card>
      <Card title="Customers">
        <Switch
          label="Allow checkout without an account"
          checked={value.guestCheckout}
          onChange={(guestCheckout) => onChange({ guestCheckout })}
        />
      </Card>
      <Card title="Returns">
        <div className="space-y-4">
          <Switch
            label="Let customers ask for a return online"
            hint="They find it in their account, on delivered orders"
            checked={value.returnsEnabled}
            onChange={(returnsEnabled) => onChange({ returnsEnabled })}
          />
          {value.returnsEnabled && (
            <NumberInput
              label="Days after delivery"
              step={1}
              min={1}
              max={365}
              required
              className="max-w-48"
              value={value.returnWindowDays}
              onChange={(returnWindowDays) => onChange({ returnWindowDays })}
            />
          )}
        </div>
      </Card>
    </>
  );
}

function SeoGroup({
  value,
  onChange,
}: {
  value: All["seo"];
  onChange: (changes: Partial<All["seo"]>) => void;
}) {
  return (
    <>
      <Card title="Homepage in search results">
        <div className="mb-5 rounded-control border border-line p-4">
          <p className="text-sm text-ink-2">
            {STORE_URL.replace(/^https?:\/\//, "")}
          </p>
          <p className="truncate text-lg">{value.title}</p>
          <p className="line-clamp-2 text-ink-2">{value.description}</p>
        </div>
        <div className="space-y-4">
          <Input
            label="Title"
            maxLength={70}
            hint={`${value.title.length} of about 60 characters`}
            value={value.title}
            onChange={(event) => onChange({ title: event.target.value })}
          />
          <Textarea
            label="Description"
            maxLength={200}
            hint={`${value.description.length} of about 155 characters`}
            value={value.description}
            onChange={(event) => onChange({ description: event.target.value })}
          />
          <ImageField
            label="Sharing image"
            hint="Shown when someone shares your store, 1200 by 630 pixels"
            value={value.shareImage}
            onChange={(shareImage) => onChange({ shareImage })}
          />
        </div>
      </Card>
      <Card title="Indexing">
        <div className="space-y-4">
          <Switch
            label="Let search engines list your store"
            checked={value.allowIndexing}
            onChange={(allowIndexing) => onChange({ allowIndexing })}
          />
          <Input
            label="Google verification code"
            hint="The content value of the tag from Search Console"
            value={value.googleVerification}
            onChange={(event) =>
              onChange({ googleVerification: event.target.value })
            }
          />
        </div>
      </Card>
    </>
  );
}

type Charges = {
  insideDhakaAmount: number;
  outsideDhakaAmount: number;
  freeShippingThreshold: number;
};

function Shipping() {
  const { data, isError, error } = useItem<Charges>(
    "/delivery-charge/settings",
  );
  if (isError) return <LoadError message={errorMessage(error)} />;
  if (!data) return <PageSkeleton />;
  return <ShippingForm initial={data} />;
}

function ShippingForm({ initial }: { initial: Charges }) {
  const [form, setForm] = useState<Charges>({
    insideDhakaAmount: initial.insideDhakaAmount,
    outsideDhakaAmount: initial.outsideDhakaAmount,
    freeShippingThreshold: initial.freeShippingThreshold || 0,
  });
  const save = useAction(() => api.put("/delivery-charge/settings", form), {
    refresh: ["/delivery-charge"],
    done: "Delivery charges saved",
  });
  const bind = (name: keyof Charges) => ({
    prefix: "৳",
    value: form[name],
    onChange: (value: number) => setForm({ ...form, [name]: value }),
  });
  return (
    <Card
      title="Delivery charges"
      description="Added at checkout from the customer's district"
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberInput
            label="Inside Dhaka"
            required
            {...bind("insideDhakaAmount")}
          />
          <NumberInput
            label="Outside Dhaka"
            required
            {...bind("outsideDhakaAmount")}
          />
          <NumberInput
            label="Free delivery from"
            hint="Order value before delivery. Leave empty to always charge."
            {...bind("freeShippingThreshold")}
          />
        </div>
        <Button type="submit" variant="primary" busy={save.isPending}>
          Save
        </Button>
      </form>
    </Card>
  );
}
