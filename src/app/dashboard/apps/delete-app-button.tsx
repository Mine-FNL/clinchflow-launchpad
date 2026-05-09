"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { deleteApp } from "./actions";

export function DeleteAppButton({ appId, appName }: { appId: string; appName: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (
      !confirm(`Delete "${appName}"? This removes its contacts, campaigns, and onboarding flows.`)
    ) {
      return;
    }
    const formData = new FormData();
    formData.set("id", appId);
    startTransition(async () => {
      const result = await deleteApp(formData);
      if (!result.ok) {
        alert(result.error ?? "Couldn't delete app.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleClick} disabled={pending}>
      {pending ? "Deleting…" : "Delete"}
    </Button>
  );
}
