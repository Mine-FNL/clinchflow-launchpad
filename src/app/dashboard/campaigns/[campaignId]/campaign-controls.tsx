"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/confirm-button";
import { archiveCampaign, launchCampaign, pauseCampaign, resumeCampaign } from "../actions";

interface Props {
  campaignId: string;
  status: "draft" | "active" | "paused" | "archived";
  hasSteps: boolean;
}

export function CampaignControls({ campaignId, status, hasSteps }: Props) {
  const router = useRouter();
  const [audience, setAudience] = useState<"new" | "all">("new");
  const [tagsAny, setTagsAny] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function dispatch(
    action: (formData: FormData) => Promise<{
      ok: boolean;
      error?: string;
      enrolled?: number;
    }>,
    extra?: Record<string, string>,
  ) {
    setError(null);
    setInfo(null);
    const formData = new FormData();
    formData.set("campaign_id", campaignId);
    if (extra) {
      for (const [key, value] of Object.entries(extra)) formData.set(key, value);
    }
    startTransition(async () => {
      const result = await action(formData);
      if (!result.ok) {
        setError(result.error ?? "Action failed.");
        return;
      }
      if (typeof result.enrolled === "number") {
        setInfo(
          result.enrolled === 0
            ? "Launched, but nobody matched the audience filter."
            : `Launched. Enrolled ${result.enrolled} ${result.enrolled === 1 ? "contact" : "contacts"}. The cron will start sending shortly.`,
        );
      } else {
        setInfo("Saved.");
      }
      router.refresh();
    });
  }

  if (status === "archived") {
    return (
      <p className="text-sm text-muted-foreground">
        This campaign is archived. Read-only — clone it to a new draft to send again.
      </p>
    );
  }

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-medium">Lifecycle</p>
          <p className="text-xs text-muted-foreground">
            {status === "draft"
              ? "Add steps, pick an audience, then launch."
              : status === "paused"
                ? "Edits allowed. Resume to keep the sequencer firing."
                : "Active — the cron is sending due steps every few minutes."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {status === "draft" || status === "paused" ? (
            <>
              <select
                value={audience}
                onChange={(event) => setAudience(event.target.value as "new" | "all")}
                disabled={pending}
                className="flex h-9 rounded-md border border-input bg-background px-2 text-xs"
              >
                <option value="new">Audience: new contacts</option>
                <option value="all">Audience: all active</option>
              </select>
              <input
                type="text"
                value={tagsAny}
                onChange={(event) => setTagsAny(event.target.value)}
                disabled={pending}
                placeholder="Tags (any of, optional)"
                className="flex h-9 rounded-md border border-input bg-background px-2 text-xs"
              />
              <Button
                size="sm"
                onClick={() => dispatch(launchCampaign, { audience, tags_any: tagsAny.trim() })}
                disabled={pending || !hasSteps}
              >
                {pending ? "…" : status === "draft" ? "Launch" : "Resume + enroll"}
              </Button>
              {status === "paused" ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => dispatch(resumeCampaign)}
                  disabled={pending}
                >
                  Resume only
                </Button>
              ) : null}
            </>
          ) : null}
          {status === "active" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => dispatch(pauseCampaign)}
              disabled={pending}
            >
              Pause
            </Button>
          ) : null}
          <ConfirmButton
            label="Archive"
            confirmLabel="Confirm archive"
            pendingLabel="Archiving…"
            variant="ghost"
            onConfirm={async () => {
              const formData = new FormData();
              formData.set("campaign_id", campaignId);
              const result = await archiveCampaign(formData);
              if (result.ok) router.refresh();
              return result;
            }}
          />
        </div>
      </div>
      {!hasSteps && (status === "draft" || status === "paused") ? (
        <p className="mt-3 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          Add at least one step before launching.
        </p>
      ) : null}
      {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      {info ? (
        <p className="mt-3 rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{info}</p>
      ) : null}
    </div>
  );
}
