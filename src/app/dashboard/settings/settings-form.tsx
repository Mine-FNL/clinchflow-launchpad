"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateOrgSettings } from "./actions";

interface Props {
  initialName: string;
  initialMailingAddress: string;
  initialSupportEmail: string;
  initialBrandColor: string;
  initialStartHour: number | null;
  initialEndHour: number | null;
  initialTimezone: string;
  initialDays: string;
  canEdit: boolean;
}

const WEEKDAY_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: "mon", label: "Mon" },
  { value: "tue", label: "Tue" },
  { value: "wed", label: "Wed" },
  { value: "thu", label: "Thu" },
  { value: "fri", label: "Fri" },
  { value: "sat", label: "Sat" },
  { value: "sun", label: "Sun" },
];

function parseDaysCsv(value: string): Set<string> {
  if (!value) return new Set();
  return new Set(
    value
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function SettingsForm({
  initialName,
  initialMailingAddress,
  initialSupportEmail,
  initialBrandColor,
  initialStartHour,
  initialEndHour,
  initialTimezone,
  initialDays,
  canEdit,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateOrgSettings(formData);
      if (!result.ok) {
        setError(result.error ?? "Couldn't save.");
        return;
      }
      setInfo("Saved.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Workspace name</Label>
        <Input
          id="name"
          name="name"
          required
          defaultValue={initialName}
          disabled={!canEdit || pending}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="mailing_address">Mailing address</Label>
        <textarea
          id="mailing_address"
          name="mailing_address"
          required
          rows={3}
          defaultValue={initialMailingAddress}
          disabled={!canEdit || pending}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          placeholder={"123 Market St, Suite 100\nSan Francisco, CA 94103\nUSA"}
        />
        <p className="text-xs text-muted-foreground">
          Required. Added to the footer of every outbound email so your sends comply with CAN-SPAM
          and GDPR.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="support_email">Support / reply-to email</Label>
        <Input
          id="support_email"
          name="support_email"
          type="email"
          defaultValue={initialSupportEmail}
          disabled={!canEdit || pending}
          placeholder="hello@yourdomain.com"
        />
        <p className="text-xs text-muted-foreground">
          Optional. Shown in the email footer; replies still go to whatever address Resend is
          sending from unless you configure a reply-to per campaign.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="brand_color">Brand color</Label>
        <Input
          id="brand_color"
          name="brand_color"
          defaultValue={initialBrandColor}
          disabled={!canEdit || pending}
          placeholder="#7c3aed"
          pattern="#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})"
        />
        <p className="text-xs text-muted-foreground">
          Optional hex code. Used as the accent on your public unsubscribe and onboarding pages and
          in the outbound email header. Leave blank for the default.
        </p>
      </div>

      <div className="space-y-3 rounded-md border bg-muted/30 p-4">
        <div className="space-y-1">
          <p className="text-sm font-medium">Send window</p>
          <p className="text-xs text-muted-foreground">
            Hours your sequencer cron is allowed to fire campaign emails, in the workspace timezone.
            Leave hours blank to send any time. Useful if your audience is in a single region (e.g.
            Qatar workweek is Sun&ndash;Thu, 9&ndash;17).
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="send_window_start_hour">Start hour (0&ndash;23)</Label>
            <Input
              id="send_window_start_hour"
              name="send_window_start_hour"
              type="number"
              min={0}
              max={23}
              defaultValue={initialStartHour ?? ""}
              disabled={!canEdit || pending}
              placeholder="9"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="send_window_end_hour">End hour (0&ndash;23)</Label>
            <Input
              id="send_window_end_hour"
              name="send_window_end_hour"
              type="number"
              min={0}
              max={23}
              defaultValue={initialEndHour ?? ""}
              disabled={!canEdit || pending}
              placeholder="17"
            />
          </div>
          <div className="col-span-2 space-y-2 sm:col-span-1">
            <Label htmlFor="send_window_timezone">Timezone</Label>
            <Input
              id="send_window_timezone"
              name="send_window_timezone"
              defaultValue={initialTimezone}
              disabled={!canEdit || pending}
              placeholder="Asia/Qatar"
              pattern="[A-Za-z][A-Za-z0-9_+\-/]{1,59}"
            />
          </div>
        </div>
        <fieldset className="space-y-2" disabled={!canEdit || pending}>
          <legend className="text-sm font-medium leading-none">Allowed weekdays</legend>
          <div className="flex flex-wrap gap-3">
            {WEEKDAY_OPTIONS.map((day) => {
              const initial = parseDaysCsv(initialDays);
              const checked = initial.size === 0 ? true : initial.has(day.value);
              return (
                <label key={day.value} className="flex cursor-pointer items-center gap-1 text-sm">
                  <input
                    type="checkbox"
                    name="send_window_days"
                    value={day.value}
                    defaultChecked={checked}
                    className="h-4 w-4 cursor-pointer accent-primary"
                  />
                  {day.label}
                </label>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            Unchecked days are skipped by the cron. Leaving the box untouched defaults to all seven
            days.
          </p>
        </fieldset>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {info ? (
        <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{info}</p>
      ) : null}
      <Button type="submit" disabled={!canEdit || pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
