"use client";

import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/confirm-button";
import { deleteCampaignStep } from "../actions";

export function DeleteStepButton({ stepId, campaignId }: { stepId: string; campaignId: string }) {
  const router = useRouter();

  async function handleConfirm() {
    const formData = new FormData();
    formData.set("id", stepId);
    formData.set("campaign_id", campaignId);
    const result = await deleteCampaignStep(formData);
    if (result.ok) router.refresh();
    return result;
  }

  return (
    <ConfirmButton
      label="Delete"
      confirmLabel="Confirm delete"
      pendingLabel="Deleting…"
      onConfirm={handleConfirm}
    />
  );
}
