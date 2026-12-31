import { useId } from "react";
import { ImageField } from "../../components/MediaPicker";
import { SaveBar } from "../../components/SaveBar";
import {
  Card,
  LoadError,
  PageHeader,
  PageSkeleton,
  Select,
  Switch,
} from "../../components/ui";
import { errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useSettings } from "../../lib/settings";

const SHOP_LAYOUTS = [
  "Standard grid",
  ...Array.from({ length: 11 }, (_, index) => `Shop layout ${index + 1}`),
];

export default function Appearance() {
  const { can } = useAuth();
  const canBrand = can("settings.manage");
  const canStyle = can("appearance.manage");
  // A group the role may not change must not be sent back
  const { draft, setGroup, query, save, isDirty, reset, guard, fonts } =
    useSettings([
      ...(canStyle ? (["appearance"] as const) : []),
      ...(canBrand ? (["store"] as const) : []),
    ]);
  if (query.isError) return <LoadError message={errorMessage(query.error)} />;
  if (!draft) return <PageSkeleton />;
  const { appearance, store } = draft;
  const fontOptions = fonts.map((font) => ({ value: font, label: font }));
  return (
    <>
      <PageHeader title="Appearance" />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        {store && (
          <Card title="Logo">
            <div className="space-y-5">
              <ImageField
                label="Logo"
                hint="Your store's name is shown when there is no logo"
                value={store.logoUrl}
                onChange={(logoUrl) => setGroup("store", { logoUrl })}
              />
              <ImageField
                label="Browser icon"
                hint="A square PNG, at least 48 by 48 pixels"
                value={store.faviconUrl}
                onChange={(faviconUrl) => setGroup("store", { faviconUrl })}
              />
            </div>
          </Card>
        )}
        {appearance && (
          <>
            <Card title="Colors and type">
              <div className="grid gap-4 sm:grid-cols-2">
                <ColorField
                  label="Accent"
                  hint="Sale prices and highlights"
                  value={appearance.accentColor}
                  onChange={(accentColor) =>
                    setGroup("appearance", { accentColor })
                  }
                />
                <ColorField
                  label="Text and buttons"
                  hint="Keep it dark enough to read"
                  value={appearance.inkColor}
                  onChange={(inkColor) => setGroup("appearance", { inkColor })}
                />
                <Select
                  label="Heading font"
                  options={fontOptions}
                  value={appearance.headingFont}
                  onChange={(event) =>
                    setGroup("appearance", { headingFont: event.target.value })
                  }
                />
                <Select
                  label="Text font"
                  options={fontOptions}
                  value={appearance.bodyFont}
                  onChange={(event) =>
                    setGroup("appearance", { bodyFont: event.target.value })
                  }
                />
              </div>
            </Card>
            <Card
              title="Layouts"
              description="See each one at /layouts in your store"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Shop page"
                  value={String(appearance.shopLayout)}
                  onChange={(event) =>
                    setGroup("appearance", {
                      shopLayout: Number(event.target.value),
                    })
                  }
                  options={SHOP_LAYOUTS.map((label, index) => ({
                    value: String(index),
                    label,
                  }))}
                />
                <Select
                  label="Product page"
                  value={String(appearance.productLayout)}
                  onChange={(event) =>
                    setGroup("appearance", {
                      productLayout: Number(event.target.value),
                    })
                  }
                  options={Array.from({ length: 11 }, (_, index) => ({
                    value: String(index + 1),
                    label: index ? `Product layout ${index + 1}` : "Standard",
                  }))}
                />
              </div>
            </Card>
            <Card title="Newsletter popup">
              <Switch
                label="Show to first-time visitors"
                hint="It appears once per visitor"
                checked={appearance.showNewsletterPopup}
                onChange={(showNewsletterPopup) =>
                  setGroup("appearance", { showNewsletterPopup })
                }
              />
            </Card>
          </>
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

function ColorField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <span className="flex gap-2">
        <input
          type="color"
          aria-label={`Pick ${label.toLowerCase()} color`}
          className="h-10 w-12 shrink-0 rounded-control border border-line-strong/60 bg-surface p-1"
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          id={id}
          className="control"
          value={value}
          maxLength={7}
          onChange={(event) => onChange(event.target.value)}
        />
      </span>
      <p className="mt-1 text-sm text-muted">{hint}</p>
    </div>
  );
}
