"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createAndSendCampaign } from "./actions";

interface AppOption {
  id: string;
  name: string;
}

export function NewCampaignForm({ apps }: { apps: AppOption[] }) {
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
      const result = await createAndSendCampaign(formData);
      if (!result.ok) {
        setError(result.error ?? "Couldn't send campaign.");
        return;
      }

      const summary = `Campaign created. Enrolled ${result.enrolled ?? 0} · sent ${result.sent ?? 0}${
        result.failed ? ` · failed ${result.failed}` : ""
      }.`;
      setInfo(result.error ? `${summary} ${result.error}` : summary);
      (event.target as HTMLFormElement).reset();
      router.refresh();
    });
  }

  if (apps.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Create an app first before launching a campaign.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Campaign name</Label>
        <Input id="name" name="name" required placeholder="May launch — first touch" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="app_id">App</Label>
        <select
          id="app_id"
          name="app_id"
          required
          defaultValue=""
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="" disabled>
            — Pick an app —
          </option>
          {apps.map((app) => (
            <option key={app.id} value={app.id}>
              {app.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="audience">Audience</Label>
        <select
          id="audience"
          name="audience"
          defaultValue="new"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="new">New contacts only</option>
          <option value="all">All active contacts (excludes unsubscribed/bounced)</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="subject">Subject</Label>
        <Input id="subject" name="subject" required placeholder="Quick intro from {{company}}" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">Body</Label>
        <textarea
          id="body"
          name="body"
          required
          rows={8}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder={`Hi {{first_name}},\n\nI'm reaching out because…`}
        />
        <p className="text-xs text-muted-foreground">
          Tokens: <code>{"{{first_name}}"}</code>, <code>{"{{last_name}}"}</code>,{" "}
          <code>{"{{email}}"}</code>, <code>{"{{company}}"}</code>. A compliant footer with your
          workspace mailing address and a per-contact unsubscribe link is appended automatically —
          don&apos;t add your own.
        </p>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {info ? (
        <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{info}</p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Sending…" : "Create + send now"}
      </Button>
    </form>
  );
}
