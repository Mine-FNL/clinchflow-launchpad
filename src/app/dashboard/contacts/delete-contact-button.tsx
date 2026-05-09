"use client";

import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/confirm-button";
import { deleteContact } from "./actions";

export function DeleteContactButton({ contactId }: { contactId: string }) {
  const router = useRouter();

  async function handleConfirm() {
    const formData = new FormData();
    formData.set("id", contactId);
    const result = await deleteContact(formData);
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
