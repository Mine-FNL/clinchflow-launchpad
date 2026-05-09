"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { deleteStep } from "../actions";

export function DeleteStepButton({ stepId, flowId }: { stepId: string; flowId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm("Delete this step?")) return;
    const formData = new FormData();
    formData.set("id", stepId);
    formData.set("flow_id", flowId);
    startTransition(async () => {
      const result = await deleteStep(formData);
      if (!result.ok) {
        alert(result.error ?? "Couldn't delete step.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleClick} disabled={pending}>
      {pending ? "…" : "Delete"}
    </Button>
  );
}
