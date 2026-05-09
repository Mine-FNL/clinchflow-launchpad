"use client";

import { useRouter } from "next/navigation";

import { ConfirmButton } from "@/components/confirm-button";
import { revokeInvite } from "./actions";

export function RevokeInviteButton({ inviteId }: { inviteId: string }) {
  const router = useRouter();

  async function handleConfirm() {
    const formData = new FormData();
    formData.set("id", inviteId);
    const result = await revokeInvite(formData);
    if (result.ok) router.refresh();
    return result;
  }

  return (
    <ConfirmButton
      label="Revoke"
      confirmLabel="Confirm revoke"
      pendingLabel="Revoking…"
      onConfirm={handleConfirm}
    />
  );
}
