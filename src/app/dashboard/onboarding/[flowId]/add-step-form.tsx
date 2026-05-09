"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addStep } from "../actions";

const STEP_KINDS = [
  { value: "checklist_item", label: "Checklist item" },
  { value: "task", label: "Task" },
  { value: "call_to_action", label: "Call to action" },
  { value: "welcome_email", label: "Welcome email" },
  { value: "survey", label: "Survey" },
];

export function AddStepForm({ flowId }: { flowId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    formData.set("flow_id", flowId);
    startTransition(async () => {
      const result = await addStep(formData);
      if (!result.ok) {
        setError(result.error ?? "Couldn't add step.");
        return;
      }
      (event.target as HTMLFormElement).reset();
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required placeholder="Connect your data source" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="kind">Kind</Label>
        <select
          id="kind"
          name="kind"
          defaultValue="checklist_item"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          {STEP_KINDS.map((kind) => (
            <option key={kind.value} value={kind.value}>
              {kind.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">Body</Label>
        <textarea
          id="body"
          name="body"
          rows={3}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Optional details shown to the contact."
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="cta_label">CTA label</Label>
          <Input id="cta_label" name="cta_label" placeholder="Open settings" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cta_url">CTA URL</Label>
          <Input id="cta_url" name="cta_url" type="url" placeholder="https://app.example.com" />
        </div>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Adding…" : "Add step"}
      </Button>
    </form>
  );
}
