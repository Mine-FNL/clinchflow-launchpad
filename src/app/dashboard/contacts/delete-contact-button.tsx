"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { deleteContact } from "./actions";

export function DeleteContactButton({ contactId }: { contactId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (
      !confirm("Delete this contact? Their messages and onboarding progress will also be removed.")
    )
      return;
    const formData = new FormData();
    formData.set("id", contactId);
    startTransition(async () => {
      const result = await deleteContact(formData);
      if (!result.ok) {
        alert(result.error ?? "Couldn't delete contact.");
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
