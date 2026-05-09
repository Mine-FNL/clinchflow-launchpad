"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/toast";

import { sendTestCampaign } from "../actions";

interface Props {
  campaignId: string;
  defaultRecipient: string;
}

export function TestSendForm({ campaignId, defaultRecipient }: Props) {
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    formData.set("campaign_id", campaignId);
    startTransition(async () => {
      const result = await sendTestCampaign(formData);
      if (!result.ok) {
        setError(result.error ?? "Couldn't send test.");
        return;
      }
      toast({
        title: "Test sent",
        description: `Step 1 sent to ${result.recipient}. Subject prefixed with [Test].`,
      });
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="test_to">Send a test of step 1 to</Label>
        <Input
          id="test_to"
          name="to"
          type="email"
          required
          defaultValue={defaultRecipient}
          placeholder="you@example.com"
        />
        <p className="text-xs text-muted-foreground">
          Sends the rendered step 1 to this address with sample merge tokens. Real sends still go
          through the cron when the campaign is launched.
        </p>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? "Sending…" : "Send test email"}
      </Button>
    </form>
  );
}
