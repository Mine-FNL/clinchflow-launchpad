"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

function safeNext(value: string | null): string {
  if (!value) return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const isInviteFlow = next.startsWith("/invite/");

  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);

    startTransition(async () => {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // Always pass org name; the trigger uses it for the auto-created org
          // even when the user is also accepting an invite.
          data: { pending_org_name: orgName || email.split("@")[0] || "My workspace" },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (!data.session) {
        setInfo(
          isInviteFlow
            ? "Account created. Check your email to confirm, then come back to this invite."
            : `Workspace "${orgName}" is ready. Check your email to confirm your account, then sign in.`,
        );
        return;
      }

      router.replace(next);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="org">{isInviteFlow ? "Personal workspace name" : "Workspace name"}</Label>
        <Input
          id="org"
          required={!isInviteFlow}
          placeholder={isInviteFlow ? "Optional — used for your personal workspace" : "Acme Inc."}
          value={orgName}
          onChange={(event) => setOrgName(event.target.value)}
        />
        {isInviteFlow ? (
          <p className="text-xs text-muted-foreground">
            You&apos;ll get a personal workspace too. After signup we&apos;ll take you back to the
            invite so you can join the inviting workspace.
          </p>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Work email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {info ? (
        <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{info}</p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : isInviteFlow ? "Create account" : "Create workspace"}
      </Button>
    </form>
  );
}
