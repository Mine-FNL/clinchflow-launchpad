"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addCampaignStep } from "../actions";

export function AddStepForm({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    formData.set("campaign_id", campaignId);
    startTransition(async () => {
      const result = await addCampaignStep(formData);
      if (!result.ok) {
        setError(result.error ?? "Couldn't add step.");
        return;
      }
      (event.target as HTMLFormElement).reset();
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="delay_hours">Wait before sending (hours)</Label>
        <Input
          id="delay_hours"
          name="delay_hours"
          type="number"
          min={0}
          defaultValue={0}
          required
        />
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
          rows={6}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder={`Hi {{first_name}},\n\nI'm reaching out because…`}
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Adding…" : "Add step"}
      </Button>
    </form>
  );
}
