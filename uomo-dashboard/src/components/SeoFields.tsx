import { Input, Textarea } from "./ui";

type Seo = { title: string; description: string };

/** The two texts search engines show, with how much of them fits. */
export function SeoFields<T extends Seo>({
  value,
  onChange,
  titlePlaceholder,
  descriptionPlaceholder,
}: {
  value: T;
  onChange: (value: T) => void;
  titlePlaceholder?: string;
  descriptionPlaceholder?: string;
}) {
  return (
    <div className="space-y-4">
      <Input
        label="Title"
        placeholder={titlePlaceholder}
        maxLength={120}
        hint={`${value.title.length} of about 60 characters`}
        value={value.title}
        onChange={(event) => onChange({ ...value, title: event.target.value })}
      />
      <Textarea
        label="Description"
        placeholder={descriptionPlaceholder}
        maxLength={320}
        hint={`${value.description.length} of about 155 characters`}
        value={value.description}
        onChange={(event) =>
          onChange({ ...value, description: event.target.value })
        }
      />
    </div>
  );
}
