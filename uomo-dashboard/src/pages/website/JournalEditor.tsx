import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ExternalLink } from "lucide-react";
import { useConfirm } from "../../components/Dialog";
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
  PublishNote,
  Switch,
  Textarea,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { STORE_URL, toLocalInput } from "../../lib/format";
import { useAction, useDraft, useItem, useLeaveGuard } from "../../lib/hooks";
import type { Journal } from "../../lib/types";

export default function JournalEditor() {
  const { id } = useParams();
  const isNew = id === "new";
  const query = useItem<Journal>(`/journals/${id}`, !isNew);
  if (query.isError) return <LoadError message={errorMessage(query.error)} />;
  if (!isNew && !query.data) return <PageSkeleton />;
  return <Editor key={id} post={query.data} />;
}

const toForm = (
  post: Journal | undefined,
  author: string,
  canPublish = false,
) => ({
  title: post?.title || "",
  slug: post?.slug || "",
  excerpt: post?.excerpt || "",
  content: post?.content || "",
  coverImage: post?.coverImage || "",
  category: post?.category || "General",
  author: post?.author || author,
  isActive: post?.isActive ?? canPublish,
  publishedAt: post?.publishedAt || new Date().toISOString(),
  seo: {
    title: post?.seo?.title || "",
    description: post?.seo?.description || "",
  },
});

function Editor({ post }: { post?: Journal }) {
  const { user, canPublish } = useAuth();
  const isLocked = !canPublish && Boolean(post?.isActive);
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [source] = useState(() => toForm(post, user?.name || "", canPublish));
  const { draft, setDraft, isDirty, accept, reset } = useDraft(source);
  const form = draft!;
  const guard = useLeaveGuard(isDirty);
  const set = (changes: Partial<typeof form>) =>
    setDraft({ ...form, ...changes });
  const bind = (
    name: "title" | "slug" | "excerpt" | "category" | "author",
  ) => ({
    value: form[name],
    onChange: (event: { target: { value: string } }) =>
      set({ [name]: event.target.value }),
  });

  const save = useAction(
    () =>
      post
        ? api.put<Journal>(`/journals/${post._id}`, form)
        : api.post<Journal>("/journals", form),
    {
      refresh: ["/journals"],
      done: "Post saved",
      onDone: (saved) => {
        accept(toForm(saved, ""));
        if (!post) {
          guard.allowLeave();
          navigate(`/website/journal/${saved._id}`, { replace: true });
        }
      },
    },
  );
  const remove = useAction(() => api.delete(`/journals/${post!._id}`), {
    refresh: ["/journals"],
    done: "Post deleted",
    onDone: () => {
      guard.allowLeave();
      navigate("/website/journal");
    },
  });

  return (
    <>
      <PageHeader
        back={{ to: "/website/journal", label: "Journal" }}
        title={form.title || "New post"}
        actions={
          <>
            {post?.isActive && (
              <ButtonLink
                external
                icon={ExternalLink}
                to={`${STORE_URL}/journal/${post.slug}`}
              >
                View
              </ButtonLink>
            )}
            <Button
              variant="primary"
              disabled={!isDirty || isLocked}
              busy={save.isPending}
              onClick={() => save.mutate()}
            >
              Save
            </Button>
          </>
        }
      />
      <PublishNote show={!canPublish} isLive={isLocked} />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <div className="space-y-4">
            <Input label="Title" required {...bind("title")} />
            <Textarea
              label="Summary"
              rows={2}
              hint="Shown in lists and search results"
              {...bind("excerpt")}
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
          <Card>
            <div className="space-y-4">
              {canPublish && (
                <Switch
                  label="Published"
                  hint="Turn off to keep it as a draft"
                  checked={form.isActive}
                  onChange={(isActive) => set({ isActive })}
                />
              )}
              <Input
                label="Date"
                hint={
                  new Date(form.publishedAt) > new Date()
                    ? "The post appears on this date"
                    : undefined
                }
                type="datetime-local"
                value={toLocalInput(form.publishedAt)}
                onChange={(event) =>
                  event.target.value &&
                  set({
                    publishedAt: new Date(event.target.value).toISOString(),
                  })
                }
              />
              <ImageField
                label="Cover image"
                value={form.coverImage}
                onChange={(coverImage) => set({ coverImage })}
              />
              <Input label="Topic" {...bind("category")} />
              <Input label="Author" {...bind("author")} />
              <Input
                label="Page address"
                hint="Made from the title if empty"
                {...bind("slug")}
              />
            </div>
          </Card>
          <Card title="Search engines">
            <SeoFields
              value={form.seo}
              titlePlaceholder={form.title}
              descriptionPlaceholder={form.excerpt}
              onChange={(seo) => set({ seo })}
            />
          </Card>
          {post && !isLocked && (
            <Button
              variant="danger"
              onClick={async () => {
                if (
                  await confirm({
                    title: "Delete this post?",
                    confirm: "Delete",
                    danger: true,
                  })
                ) {
                  remove.mutate();
                }
              }}
            >
              Delete post
            </Button>
          )}
        </div>
      </div>
      <SaveBar
        guard={guard}
        isDirty={isDirty}
        isSaving={save.isPending}
        onSave={() => save.mutate()}
        onReset={post && reset}
      />
    </>
  );
}
