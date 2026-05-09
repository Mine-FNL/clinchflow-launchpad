"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createApp } from "./actions";

export function NewAppForm({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await createApp(formData);
      if (!result.ok) {
        setError(result.error ?? "Couldn't create app.");
        return;
      }
      (event.target as HTMLFormElement).reset();
      router.refresh();
      onDone?.();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">App name</Label>
        <Input id="name" name="name" required placeholder="My Product" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input id="description" name="description" placeholder="What this app does" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="website_url">Website</Label>
        <Input id="website_url" name="website_url" type="url" placeholder="https://example.com" />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Creating…" : "Create app"}
      </Button>
    </form>
  );
}
