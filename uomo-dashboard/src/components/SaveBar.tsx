import { useEffect } from "react";
import { useLeaveGuard } from "../lib/hooks";
import { useConfirm } from "./Dialog";
import { Button } from "./ui";

/** Appears at the bottom while a form has unsaved changes. */
export function SaveBar({
  isDirty,
  isSaving,
  onSave,
  onReset,
  label = "Save",
  guard,
}: {
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => void;
  onReset?: () => void;
  label?: string;
  guard: ReturnType<typeof useLeaveGuard>;
}) {
  const confirm = useConfirm();
  const { blocker } = guard;
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    confirm({
      title: "Leave without saving?",
      body: "Your changes on this page will be lost.",
      confirm: "Leave page",
      danger: true,
    }).then((leave) => (leave ? blocker.proceed() : blocker.reset()));
    // One question per blocked navigation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocker.state]);

  if (!isDirty) return null;
  return (
    <div className="sticky bottom-4 z-10 mt-6 flex items-center justify-between gap-3 rounded-card bg-ink px-5 py-3 text-on-ink shadow-lg">
      <span>Unsaved changes</span>
      <span className="flex gap-2">
        {onReset && (
          <button
            type="button"
            className="h-9 rounded-control px-4 hover:bg-on-ink/15"
            onClick={onReset}
          >
            Discard
          </button>
        )}
        <Button
          className="!h-9 !border-0 text-ink"
          busy={isSaving}
          onClick={onSave}
        >
          {label}
        </Button>
      </span>
    </div>
  );
}
