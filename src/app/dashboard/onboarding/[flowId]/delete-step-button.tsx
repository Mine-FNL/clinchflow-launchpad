"use client";

import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/confirm-button";
import { deleteStep } from "../actions";

export function DeleteStepButton({ stepId, flowId }: { stepId: string; flowId: string }) {
  const router = useRouter();

  async function handleConfirm() {
    const formData = new FormData();
    formData.set("id", stepId);
    formData.set("flow_id", flowId);
    const result = await deleteStep(formData);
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
