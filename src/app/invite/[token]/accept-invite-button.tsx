"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { acceptInvite } from "./actions";

export function AcceptInviteButton({ token, orgName }: { token: string; orgName: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    const formData = new FormData();
    formData.set("token", token);
    startTransition(async () => {
      const result = await acceptInvite(formData);
      if (!result.ok) {
        setError(result.error ?? "Couldn't accept invite.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <Button onClick={handleClick} disabled={pending} className="w-full">
        {pending ? "Joining…" : `Accept and join ${orgName}`}
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
