"use client";

import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/confirm-button";
import { deleteApp } from "./actions";

export function DeleteAppButton({ appId, appName }: { appId: string; appName: string }) {
  const router = useRouter();

  async function handleConfirm() {
    const formData = new FormData();
    formData.set("id", appId);
    const result = await deleteApp(formData);
    if (result.ok) router.refresh();
    return result;
  }

  return (
    <ConfirmButton
      label="Delete"
      confirmLabel={`Delete ${appName}?`}
      pendingLabel="Deleting…"
      onConfirm={handleConfirm}
    />
  );
}
