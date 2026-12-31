import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useConfirm } from "../../components/Dialog";
import { SaveBar } from "../../components/SaveBar";
import {
  Button,
  Card,
  LoadError,
  PageHeader,
  PageSkeleton,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { ago } from "../../lib/format";
import { useAction, useDraft, useLeaveGuard } from "../../lib/hooks";
import type { Section } from "../../lib/types";
import { Preview } from "./Preview";
import { SectionsEditor } from "./SectionsEditor";

type Home = {
  sections: Section[];
  hasDraft: boolean;
  publishedAt: string | null;
};
const KEY = ["/cms/admin/home"];

export default function Homepage() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    queryFn: () => api.get<Home>("/cms/admin/home"),
    // A refetch while editing would fight with the draft
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    gcTime: 0,
  });
  const { canPublish } = useAuth();
  const confirm = useConfirm();
  const { draft, setDraft, isDirty, accept } = useDraft(query.data?.sections);
  const guard = useLeaveGuard(isDirty);
  const [openId, setOpenId] = useState<string | null>(null);

  const store = (home: Home) => {
    accept(home.sections);
    client.setQueryData(KEY, home);
  };
  const body = { sections: draft };
  const saveDraft = useAction(
    () => api.put<Home>("/cms/admin/home/draft", body),
    {
      done: "Draft saved. Your store has not changed.",
      onDone: store,
    },
  );
  const publish = useAction(
    () => api.post<Home>("/cms/admin/home/publish", body),
    {
      done: "Published. Your store updates within a minute.",
      onDone: store,
    },
  );
  const discard = useAction(() => api.delete<Home>("/cms/admin/home/draft"), {
    done: "Draft discarded",
    onDone: (home) => {
      setOpenId(null);
      store(home);
    },
  });

  if (query.isError) {
    return (
      <LoadError
        message={errorMessage(query.error)}
        onRetry={() => query.refetch()}
      />
    );
  }
  if (!draft || !query.data) return <PageSkeleton />;

  const { hasDraft, publishedAt } = query.data;
  return (
    <>
      <PageHeader
        title="Homepage"
        description={
          hasDraft
            ? "You have a draft that is not published yet"
            : publishedAt
              ? `Published ${ago(publishedAt).toLowerCase()}`
              : "Showing your store's original homepage"
        }
        actions={
          <>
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
              disabled={!isDirty}
              busy={saveDraft.isPending}
              onClick={() => saveDraft.mutate()}
            >
              Save draft
            </Button>
            {canPublish && (
              <Button
                variant="primary"
                disabled={!isDirty && !hasDraft}
                busy={publish.isPending}
                onClick={() => publish.mutate()}
              >
                Publish
              </Button>
            )}
          </>
        }
      />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Card
          flush
          className="xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto"
        >
          <SectionsEditor
            sections={draft}
            onChange={setDraft}
            openId={openId}
            setOpenId={setOpenId}
            emptyText="Your homepage is empty. Add a section to start."
          />
        </Card>
        <Preview
          kind="home"
          url="/cms/admin/home/preview"
          body={body}
          activeId={openId}
        />
      </div>
      <SaveBar
        guard={guard}
        isDirty={isDirty}
        isSaving={saveDraft.isPending}
        onSave={() => saveDraft.mutate()}
        onReset={() => {
          setOpenId(null);
          setDraft(query.data.sections);
        }}
        label="Save draft"
      />
    </>
  );
}
