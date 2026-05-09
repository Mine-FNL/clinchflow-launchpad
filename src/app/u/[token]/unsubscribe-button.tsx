"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { unsubscribe } from "./actions";

export function UnsubscribeButton({ token }: { token: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    const formData = new FormData();
    formData.set("token", token);
    startTransition(async () => {
      const result = await unsubscribe(formData);
      if (!result.ok) {
        return;
      }
      router.refresh();
    });
  }

  return (
    <Button onClick={handleClick} disabled={pending} className="w-full">
      {pending ? "Unsubscribing…" : "Unsubscribe"}
    </Button>
  );
}
