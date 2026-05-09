"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { deleteFlow } from "../actions";

export function DeleteFlowButton({ flowId, flowName }: { flowId: string; flowName: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm(`Delete "${flowName}"? Steps and contact progress will be removed.`)) return;
    const formData = new FormData();
    formData.set("id", flowId);
    startTransition(async () => {
      const result = await deleteFlow(formData);
      if (!result.ok) {
        alert(result.error ?? "Couldn't delete flow.");
        return;
      }
      router.push("/dashboard/onboarding");
    });
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} disabled={pending}>
      {pending ? "…" : "Delete flow"}
    </Button>
  );
}
