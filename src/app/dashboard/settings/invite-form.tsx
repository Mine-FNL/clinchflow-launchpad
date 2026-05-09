"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createInvite } from "./actions";

export function InviteForm({ canInviteOwner }: { canInviteOwner: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<{ url: string; emailSent: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await createInvite(formData);
      if (!result.ok || !result.inviteUrl) {
        setError(result.error ?? "Couldn't create invite.");
        return;
      }
      setInfo({ url: result.inviteUrl, emailSent: result.emailSent ?? false });
      (event.target as HTMLFormElement).reset();
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_140px]">
        <div className="space-y-2">
          <Label htmlFor="email">Email (optional)</Label>
          <Input id="email" name="email" type="email" placeholder="teammate@company.com" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <select
            id="role"
            name="role"
            defaultValue="member"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
            {canInviteOwner ? <option value="owner">Owner</option> : null}
          </select>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Leave email blank to mint an open link anyone can use. With an email set, only that address
        can accept (and we&apos;ll email it the link if Resend is configured).
      </p>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {info ? (
        <div className="space-y-2 rounded-md border border-primary/30 bg-primary/5 p-3 text-sm">
          <p className="font-medium text-primary">
            {info.emailSent ? "Invite created and emailed." : "Invite created — share this link."}
          </p>
          <Input readOnly value={info.url} onFocus={(e) => e.currentTarget.select()} />
        </div>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create invite"}
      </Button>
    </form>
  );
}
