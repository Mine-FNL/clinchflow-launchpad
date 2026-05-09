"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import { setFlowPublished } from "../actions";

export function PublishToggle({ flowId, published }: { flowId: string; published: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  function toggle() {
    const formData = new FormData();
    formData.set("id", flowId);
    formData.set("published", published ? "false" : "true");
    startTransition(async () => {
      const result = await setFlowPublished(formData);
      if (!result.ok) {
        toast({
          description: result.error ?? "Couldn't update flow.",
          variant: "destructive",
        });
        return;
      }
      router.refresh();
    });
  }

  return (
    <Button
      variant={published ? "secondary" : "default"}
      size="sm"
      onClick={toggle}
      disabled={pending}
    >
      {pending ? "…" : published ? "Unpublish" : "Publish"}
    </Button>
  );
}
