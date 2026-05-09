"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCampaign } from "./actions";

interface AppOption {
  id: string;
  name: string;
}

export function NewCampaignForm({ apps }: { apps: AppOption[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await createCampaign(formData);
      if (!result.ok || !result.campaignId) {
        setError(result.error ?? "Couldn't create campaign.");
        return;
      }
      router.push(`/dashboard/campaigns/${result.campaignId}`);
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
    <form onSubmit={handleSubmit} className="space-y-3">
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
        <Label htmlFor="description">Description (optional)</Label>
        <Input id="description" name="description" placeholder="What this campaign is for" />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Creating…" : "Create draft"}
      </Button>
    </form>
  );
}
