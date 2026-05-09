"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";

import { duplicateCampaign } from "../actions";

export function DuplicateCampaignButton({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    const formData = new FormData();
    formData.set("campaign_id", campaignId);
    startTransition(async () => {
      const result = await duplicateCampaign(formData);
      if (!result.ok || !result.campaignId) {
        toast({
          description: result.error ?? "Couldn't duplicate.",
          variant: "destructive",
        });
        return;
      }
      router.push(`/dashboard/campaigns/${result.campaignId}`);
    });
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleClick} disabled={pending}>
      {pending ? "Cloning…" : "Duplicate"}
    </Button>
  );
}
