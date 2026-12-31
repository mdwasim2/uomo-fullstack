import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { ExternalLink } from "lucide-react";
import { useConfirm } from "../../components/Dialog";
import { RichText } from "../../components/RichText";
import { SaveBar } from "../../components/SaveBar";
import {
  Button,
  ButtonLink,
  Card,
  Input,
  LoadError,
  PageHeader,
  PageSkeleton,
  Status,
  Switch,
  Textarea,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { STORE_URL } from "../../lib/format";
import { useAction, useDraft, useItem, useLeaveGuard } from "../../lib/hooks";
import type { Page } from "../../lib/types";
import { TEMPLATES } from "./templates";

type Form = {
  title: string;
  slug: string;
  content: string;
  isListed: boolean;
  seo: { title: string; description: string };
};

const toForm = (page?: Partial<Page>): Form => ({
  title: page?.title || "",
  slug: page?.slug || "",
  content: page?.content || "",
  isListed: page?.isListed !== false,
  seo: {
    title: page?.seo?.title || "",
    description: page?.seo?.description || "",
  },
});

export default function PageEditor() {
  const { id } = useParams();
  const isNew = id === "new";
  const [params] = useSearchParams();
  const query = useItem<Page>(`/cms/admin/pages/${id}`, !isNew);
  if (query.isError) return <LoadError message={errorMessage(query.error)} />;
  if (!isNew && !query.data) return <PageSkeleton />;
  return (
    <Editor
      key={id}
      page={query.data}
      template={TEMPLATES.find((item) => item.slug === params.get("template"))}
    />
  );
}

function Editor({ page, template }: { page?: Page; template?: Partial<Page> }) {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [source] = useState(() => toForm(page || template));
  const { draft, setDraft, isDirty, accept, reset } = useDraft(source);
  const form = draft!;
  const guard = useLeaveGuard(isDirty);
  const isPublished = page?.status === "published";
  const refresh = ["/cms/admin/pages"];

  const save = useAction(
    (status: Page["status"]) => {
      const { slug, ...rest } = form;
      const body = { ...rest, ...(slug && { slug }), status };
      return page
        ? api.put<Page>(`/cms/admin/pages/${page._id}`, body)
        : api.post<Page>("/cms/admin/pages", body);
    },
    {
      refresh,
      done: (_saved, status) =>
        status === "published" ? "Page is live" : "Saved as a draft",
      onDone: (saved) => {
        accept(toForm(saved));
        if (!page) {
          guard.allowLeave();
          navigate(`/website/pages/${saved._id}`, { replace: true });
        }
      },
    },
  );
  const remove = useAction(() => api.delete(`/cms/admin/pages/${page!._id}`), {
    refresh,
    done: "Page deleted",
    onDone: () => {
      guard.allowLeave();
      navigate("/website/pages");
    },
  });
  const publish = async () => {
    const blank = form.content.match(/\[[^\]<]{8,}\]/);
    if (
      !blank ||
      (await confirm({
        title: "Some parts are not filled in",
        body: `Customers would see "${blank[0]}".`,
        confirm: "Publish anyway",
      }))
    ) {
      save.mutate("published");
    }
  };

  return (
    <>
      <title>{`${form.title || "New page"} | Uomo admin`}</title>
      <PageHeader
        back={{ to: "/website/pages", label: "Pages" }}
        title={
          <>
            {form.title || "New page"}
            {page && <Status value={page.status} />}
          </>
        }
        actions={
          <>
            {isPublished && (
              <ButtonLink
                external
                icon={ExternalLink}
                to={`${STORE_URL}/${page.slug}`}
              >
                View
              </ButtonLink>
            )}
            <Button
              disabled={!form.title}
              busy={save.isPending && save.variables === "draft"}
              onClick={() => save.mutate("draft")}
            >
              {isPublished ? "Unpublish" : "Save draft"}
            </Button>
            <Button
              variant="primary"
              disabled={!form.title || (isPublished && !isDirty)}
              busy={save.isPending && save.variables === "published"}
              onClick={publish}
            >
              {isPublished ? "Save" : "Publish"}
            </Button>
          </>
        }
      />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <div className="space-y-4">
            <Input
              label="Title"
              required
              maxLength={160}
              value={form.title}
              onChange={(event) =>
                setDraft({ ...form, title: event.target.value })
              }
            />
            <RichText
              label="Content"
              height={520}
              value={form.content}
              onChange={(content) =>
                setDraft((current) => ({ ...current!, content }))
              }
            />
          </div>
        </Card>
        <div className="space-y-5">
          <Card title="Address">
            <Input
              label="Page address"
              hint={`${STORE_URL.replace(/^https?:\/\//, "")}/${form.slug || "made-from-the-title"}`}
              value={form.slug}
              onChange={(event) =>
                setDraft({ ...form, slug: event.target.value })
              }
            />
            <div className="mt-4">
              <Switch
                label="Include in the sitemap"
                hint="Turn off for pages you only share by link"
                checked={form.isListed}
                onChange={(isListed) => setDraft({ ...form, isListed })}
              />
            </div>
          </Card>
          <Card title="Search engines">
            <div className="space-y-4">
              <Input
                label="Title"
                placeholder={form.title}
                maxLength={120}
                value={form.seo.title}
                onChange={(event) =>
                  setDraft({
                    ...form,
                    seo: { ...form.seo, title: event.target.value },
                  })
                }
              />
              <Textarea
                label="Description"
                maxLength={320}
                hint={`${form.seo.description.length} of about 155 characters`}
                value={form.seo.description}
                onChange={(event) =>
                  setDraft({
                    ...form,
                    seo: { ...form.seo, description: event.target.value },
                  })
                }
              />
            </div>
          </Card>
          {page && (
            <Button
              variant="danger"
              onClick={async () => {
                if (
                  await confirm({
                    title: `Delete ${page.title}?`,
                    body: "Links to it will stop working.",
                    confirm: "Delete",
                    danger: true,
                  })
                ) {
                  remove.mutate();
                }
              }}
            >
              Delete page
            </Button>
          )}
        </div>
      </div>
      <SaveBar
        guard={guard}
        isDirty={isDirty}
        isSaving={save.isPending}
        onSave={() => (isPublished ? publish() : save.mutate("draft"))}
        onReset={page && reset}
        label={isPublished ? "Save" : "Save draft"}
      />
    </>
  );
}
