"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateOrgSettings } from "./actions";

interface Props {
  initialName: string;
  initialMailingAddress: string;
  initialSupportEmail: string;
  initialBrandColor: string;
  canEdit: boolean;
}

export function SettingsForm({
  initialName,
  initialMailingAddress,
  initialSupportEmail,
  initialBrandColor,
  canEdit,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateOrgSettings(formData);
      if (!result.ok) {
        setError(result.error ?? "Couldn't save.");
        return;
      }
      setInfo("Saved.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Workspace name</Label>
        <Input
          id="name"
          name="name"
          required
          defaultValue={initialName}
          disabled={!canEdit || pending}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="mailing_address">Mailing address</Label>
        <textarea
          id="mailing_address"
          name="mailing_address"
          required
          rows={3}
          defaultValue={initialMailingAddress}
          disabled={!canEdit || pending}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          placeholder={"123 Market St, Suite 100\nSan Francisco, CA 94103\nUSA"}
        />
        <p className="text-xs text-muted-foreground">
          Required. Added to the footer of every outbound email so your sends comply with CAN-SPAM
          and GDPR.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="support_email">Support / reply-to email</Label>
        <Input
          id="support_email"
          name="support_email"
          type="email"
          defaultValue={initialSupportEmail}
          disabled={!canEdit || pending}
          placeholder="hello@yourdomain.com"
        />
        <p className="text-xs text-muted-foreground">
          Optional. Shown in the email footer; replies still go to whatever address Resend is
          sending from unless you configure a reply-to per campaign.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="brand_color">Brand color</Label>
        <Input
          id="brand_color"
          name="brand_color"
          defaultValue={initialBrandColor}
          disabled={!canEdit || pending}
          placeholder="#7c3aed"
          pattern="#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})"
        />
        <p className="text-xs text-muted-foreground">
          Optional hex code. Used as the accent on your public unsubscribe and onboarding pages and
          in the outbound email header. Leave blank for the default.
        </p>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {info ? (
        <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{info}</p>
      ) : null}
      <Button type="submit" disabled={!canEdit || pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
