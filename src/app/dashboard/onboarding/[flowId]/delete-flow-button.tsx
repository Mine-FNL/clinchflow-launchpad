"use client";

import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/confirm-button";
import { deleteFlow } from "../actions";

export function DeleteFlowButton({ flowId, flowName }: { flowId: string; flowName: string }) {
  const router = useRouter();

  async function handleConfirm() {
    const formData = new FormData();
    formData.set("id", flowId);
    const result = await deleteFlow(formData);
    if (result.ok) router.push("/dashboard/onboarding");
    return result;
  }

  return (
    <ConfirmButton
      label="Delete flow"
      confirmLabel={`Confirm delete ${flowName}?`}
      pendingLabel="Deleting…"
      variant="outline"
      onConfirm={handleConfirm}
    />
  );
}
