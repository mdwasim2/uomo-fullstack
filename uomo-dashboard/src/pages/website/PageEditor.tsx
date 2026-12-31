import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { ExternalLink, Eye } from "lucide-react";
import { Dialog, useConfirm } from "../../components/Dialog";
import { ImageField } from "../../components/MediaPicker";
import { RichText } from "../../components/RichText";
import { SaveBar } from "../../components/SaveBar";
import { SeoFields } from "../../components/SeoFields";
import {
  Button,
  ButtonLink,
  Card,
  Input,
  LoadError,
  PageHeader,
  PageSkeleton,
  Select,
  Status,
  Switch,
  Textarea,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { STORE_URL } from "../../lib/format";
import { useAction, useDraft, useItem, useLeaveGuard } from "../../lib/hooks";
import type { Page, PageContent } from "../../lib/types";
import { Preview } from "./Preview";
import { SectionsEditor } from "./SectionsEditor";
import { TEMPLATES } from "./templates";

/** What is being worked on: the waiting draft of a live page, or the page. */
const toForm = (page?: Partial<Page>): PageContent => {
  const source = { ...page, ...page?.draft };
  return {
    title: source.title || "",
    slug: source.slug || "",
    content: source.content || "",
    banner: {
      image: source.banner?.image || "",
      text: source.banner?.text || "",
      textColor: source.banner?.textColor || "dark",
    },
    sections: source.sections || [],
    isListed: source.isListed !== false,
    seo: {
      title: source.seo?.title || "",
      description: source.seo?.description || "",
      image: source.seo?.image || "",
    },
  };
};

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
  const { canPublish } = useAuth();
  const [source] = useState(() => toForm(page || template));
  const { draft, setDraft, isDirty, accept, reset } = useDraft(source);
  const form = draft!;
  const set = (changes: Partial<PageContent>) =>
    setDraft((current) => ({ ...current!, ...changes }));
  const guard = useLeaveGuard(isDirty);
  const [openId, setOpenId] = useState<string | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const isPublished = page?.status === "published";
  const isBuiltIn = page?.kind === "builtin";
  const hasDraft = Boolean(page?.draft);
  const refresh = ["/cms/admin/pages"];
  const { slug, ...rest } = form;
  const body = { ...rest, ...(slug && { slug }) };
  const url = `/cms/admin/pages/${page?._id}`;
  const store = (saved: Page) => {
    accept(toForm(saved));
    setOpenId(null);
  };

  const save = useAction(
    (action: "draft" | "publish" | "unpublish") => {
      if (action === "unpublish")
        return api.put<Page>(url, { status: "draft" });
      if (action === "draft" && page)
        return api.put<Page>(`${url}/draft`, body);
      const status = action === "draft" ? "draft" : "published";
      return page
        ? api.put<Page>(url, { ...body, status })
        : api.post<Page>("/cms/admin/pages", { ...body, status });
    },
    {
      refresh,
      done: (_saved, action) =>
        action === "publish"
          ? "Published. Your store updates within a minute."
          : action === "unpublish"
            ? "The page is no longer in your store"
            : isPublished
              ? "Draft saved. Your store has not changed."
              : "Draft saved",
      onDone: (saved) => {
        store(saved);
        if (!page) {
          guard.allowLeave();
          navigate(`/website/pages/${saved._id}`, { replace: true });
        }
      },
    },
  );
  const discard = useAction(() => api.delete<Page>(`${url}/draft`), {
    refresh,
    done: "Draft discarded",
    onDone: store,
  });
  const remove = useAction(() => api.delete(url), {
    refresh,
    done: isBuiltIn ? "Original texts are back" : "Page deleted",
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
      save.mutate("publish");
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
        description={
          hasDraft
            ? "You have changes that are not published yet"
            : isBuiltIn && !isPublished
              ? "Your store shows its original texts until you publish"
              : undefined
        }
        actions={
          <>
            <Button icon={Eye} onClick={() => setIsPreviewing(true)}>
              Preview
            </Button>
            {isPublished && (
              <ButtonLink
                external
                icon={ExternalLink}
                to={`${STORE_URL}/${page.slug}`}
              >
                View
              </ButtonLink>
            )}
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
              variant={canPublish ? "secondary" : "primary"}
              disabled={!form.title || (Boolean(page) && !isDirty)}
              busy={save.isPending && save.variables === "draft"}
              onClick={() => save.mutate("draft")}
            >
              Save draft
            </Button>
            {canPublish && (
              <Button
                variant="primary"
                disabled={!form.title || (isPublished && !isDirty && !hasDraft)}
                busy={save.isPending && save.variables === "publish"}
                onClick={publish}
              >
                {isPublished ? "Publish changes" : "Publish"}
              </Button>
            )}
          </>
        }
      />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="min-w-0 space-y-5 xl:col-span-2">
          <Card>
            <div className="space-y-4">
              <Input
                label="Title"
                required
                maxLength={160}
                value={form.title}
                onChange={(event) => set({ title: event.target.value })}
              />
              <RichText
                label={isBuiltIn ? "Introduction" : "Content"}
                height={isBuiltIn ? 260 : 460}
                value={form.content}
                onChange={(content) => set({ content })}
              />
              {isBuiltIn && (
                <p className="text-sm text-muted">
                  Shown under the title. The store fills in the rest of this
                  page itself.
                </p>
              )}
            </div>
          </Card>
          <Card flush>
            <SectionsEditor
              sections={form.sections}
              onChange={(sections) => set({ sections })}
              openId={openId}
              setOpenId={setOpenId}
              emptyText={
                isBuiltIn
                  ? "Add banners, products or questions below this page."
                  : "Add banners, products or questions below the text."
              }
            />
          </Card>
        </div>
        <div className="space-y-5">
          <Card
            title="Banner"
            description="A wide picture behind the title. Leave it empty for a plain title."
          >
            <div className="space-y-4">
              <ImageField
                label="Image"
                hint="About 1920 by 800 pixels"
                value={form.banner.image}
                onChange={(image) => set({ banner: { ...form.banner, image } })}
              />
              <Textarea
                label="Text under the title"
                rows={2}
                maxLength={300}
                value={form.banner.text}
                onChange={(event) =>
                  set({ banner: { ...form.banner, text: event.target.value } })
                }
              />
              {form.banner.image && (
                <Select
                  label="Text color"
                  options={[
                    { value: "dark", label: "Dark" },
                    { value: "light", label: "Light" },
                  ]}
                  value={form.banner.textColor}
                  onChange={(event) =>
                    set({
                      banner: {
                        ...form.banner,
                        textColor: event.target.value as "dark" | "light",
                      },
                    })
                  }
                />
              )}
            </div>
          </Card>
          {!isBuiltIn && (
            <Card title="Address">
              <Input
                label="Page address"
                hint={`${STORE_URL.replace(/^https?:\/\//, "")}/${form.slug || "made-from-the-title"}. The old address keeps working after a change.`}
                value={form.slug}
                onChange={(event) => set({ slug: event.target.value })}
              />
              <div className="mt-4">
                <Switch
                  label="Include in the sitemap"
                  hint="Turn off for pages you only share by link"
                  checked={form.isListed}
                  onChange={(isListed) => set({ isListed })}
                />
              </div>
            </Card>
          )}
          <Card title="Search engines">
            <SeoFields
              value={form.seo}
              titlePlaceholder={form.title}
              onChange={(seo) => set({ seo })}
            />
            <div className="mt-4">
              <ImageField
                label="Sharing image"
                hint="Shown when someone shares this page. The banner is used when empty."
                value={form.seo.image}
                onChange={(image) => set({ seo: { ...form.seo, image } })}
              />
            </div>
          </Card>
          {page && (canPublish || !isPublished) && (
            <div className="flex flex-wrap gap-2">
              {isPublished && !isBuiltIn && (
                <Button
                  busy={save.isPending && save.variables === "unpublish"}
                  onClick={async () => {
                    if (
                      await confirm({
                        title: `Take ${page.title} off your store?`,
                        body: "Links to it stop working until you publish it again.",
                        confirm: "Unpublish",
                        danger: true,
                      })
                    ) {
                      save.mutate("unpublish");
                    }
                  }}
                >
                  Unpublish
                </Button>
              )}
              <Button
                variant="danger"
                onClick={async () => {
                  if (
                    await confirm(
                      isBuiltIn
                        ? {
                            title: "Bring back the original texts?",
                            body: "Your title, introduction, banner and sections for this page are deleted.",
                            confirm: "Bring back",
                            danger: true,
                          }
                        : {
                            title: `Delete ${page.title}?`,
                            body: "Links to it will stop working.",
                            confirm: "Delete",
                            danger: true,
                          },
                    )
                  ) {
                    remove.mutate();
                  }
                }}
              >
                {isBuiltIn ? "Use original texts" : "Delete page"}
              </Button>
            </div>
          )}
        </div>
      </div>
      {isPreviewing && (
        <Dialog wide title="Preview" onClose={() => setIsPreviewing(false)}>
          <Preview
            kind="page"
            url="/cms/admin/pages/preview"
            body={{ ...body, title: form.title || "Untitled" }}
            extra={{ kind: page?.kind, slug: page?.slug }}
          />
        </Dialog>
      )}
      <SaveBar
        guard={guard}
        isDirty={isDirty}
        isSaving={save.isPending}
        onSave={() => save.mutate("draft")}
        onReset={page && reset}
        label="Save draft"
      />
    </>
  );
}
