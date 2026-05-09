"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Squircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/toast";

import { DeleteAppButton } from "./delete-app-button";
import { updateApp } from "./actions";

interface Props {
  app: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    website_url: string | null;
    logo_url: string | null;
  };
}

export function AppRow({ app }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    formData.set("id", app.id);
    startTransition(async () => {
      const result = await updateApp(formData);
      if (!result.ok) {
        setError(result.error ?? "Couldn't save.");
        return;
      }
      toast({ description: "App updated." });
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <li className="rounded-lg border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          {app.logo_url ? (
            <Image
              src={app.logo_url}
              alt=""
              width={40}
              height={40}
              unoptimized
              className="h-10 w-10 shrink-0 rounded-md border bg-background object-contain"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-muted">
              <Squircle className="h-5 w-5 text-muted-foreground" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold">{app.name}</p>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {app.description ?? app.slug}
            </p>
            {app.website_url ? (
              <a
                href={app.website_url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-xs text-primary hover:underline"
              >
                {app.website_url}
              </a>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={() => setOpen((v) => !v)}>
            {open ? "Close" : "Edit"}
          </Button>
          <DeleteAppButton appId={app.id} appName={app.name} />
        </div>
      </div>

      {open ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t pt-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`name-${app.id}`}>Name</Label>
              <Input id={`name-${app.id}`} name="name" required defaultValue={app.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`website-${app.id}`}>Website</Label>
              <Input
                id={`website-${app.id}`}
                name="website_url"
                type="url"
                defaultValue={app.website_url ?? ""}
                placeholder="https://example.com"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`description-${app.id}`}>Description</Label>
            <Input
              id={`description-${app.id}`}
              name="description"
              defaultValue={app.description ?? ""}
              placeholder="Short description"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`logo-${app.id}`}>Logo URL</Label>
            <Input
              id={`logo-${app.id}`}
              name="logo_url"
              type="url"
              defaultValue={app.logo_url ?? ""}
              placeholder="https://cdn.example.com/logo.png"
            />
            <p className="text-xs text-muted-foreground">
              Optional. Shown in the public onboarding viewer header. Paste a hosted image URL —
              there&apos;s no upload yet.
            </p>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      ) : null}
    </li>
  );
}
