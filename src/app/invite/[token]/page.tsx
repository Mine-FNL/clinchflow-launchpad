import Link from "next/link";
import { Rocket } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

import { AcceptInviteButton } from "./accept-invite-button";

export const metadata = {
  title: "You're invited",
};

interface InviteRow {
  id: string;
  organization_id: string;
  email: string | null;
  role: "owner" | "admin" | "member";
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  organizations: { name: string } | { name: string }[] | null;
}

function inviteState(row: InviteRow): "pending" | "accepted" | "revoked" | "expired" {
  if (row.revoked_at) return "revoked";
  if (row.accepted_at) return "accepted";
  if (new Date(row.expires_at) < new Date()) return "expired";
  return "pending";
}

export default async function InviteAcceptPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const admin = createAdminClient();
  const supabase = await createClient();

  const { data: invite } = await admin
    .from("organization_invites")
    .select(
      "id, organization_id, email, role, expires_at, accepted_at, revoked_at, organizations(name)",
    )
    .eq("token", token)
    .maybeSingle<InviteRow>();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const orgRaw = invite?.organizations;
  const org = Array.isArray(orgRaw)
    ? (orgRaw[0] as { name?: string } | undefined)
    : (orgRaw as { name?: string } | null | undefined);
  const orgName = org?.name ?? "this workspace";

  const state = invite ? inviteState(invite) : null;

  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <header className="border-b bg-background">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Rocket className="h-5 w-5 text-primary" />
            <span>Clinchflow</span>
          </Link>
        </div>
      </header>
      <main className="container flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          {!invite ? (
            <>
              <CardHeader>
                <CardTitle>Invite not found</CardTitle>
                <CardDescription>
                  This link is invalid or has been removed. Ask the workspace owner for a new one.
                </CardDescription>
              </CardHeader>
            </>
          ) : state === "revoked" ? (
            <>
              <CardHeader>
                <CardTitle>Invite revoked</CardTitle>
                <CardDescription>The owner of {orgName} cancelled this invite.</CardDescription>
              </CardHeader>
            </>
          ) : state === "accepted" ? (
            <>
              <CardHeader>
                <CardTitle>Already used</CardTitle>
                <CardDescription>This invite has already been accepted.</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
                  Go to dashboard
                </Link>
              </CardContent>
            </>
          ) : state === "expired" ? (
            <>
              <CardHeader>
                <CardTitle>Invite expired</CardTitle>
                <CardDescription>
                  Ask the workspace owner for a fresh link — invites are valid for 14 days.
                </CardDescription>
              </CardHeader>
            </>
          ) : (
            <>
              <CardHeader>
                <CardTitle>Join {orgName}</CardTitle>
                <CardDescription>
                  You&apos;ve been invited as a <span className="font-medium">{invite.role}</span>.
                  {invite.email ? (
                    <>
                      {" "}
                      Accept with the email <span className="font-medium">{invite.email}</span>.
                    </>
                  ) : null}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!user ? (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Sign in or create an account to accept.
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Link
                        href={`/signup?next=/invite/${token}`}
                        className={buttonVariants({ size: "sm" })}
                      >
                        Create account
                      </Link>
                      <Link
                        href={`/login?next=/invite/${token}`}
                        className={buttonVariants({ size: "sm", variant: "outline" })}
                      >
                        Sign in
                      </Link>
                    </div>
                  </div>
                ) : invite.email &&
                  user.email &&
                  invite.email.toLowerCase() !== user.email.toLowerCase() ? (
                  <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    You&apos;re signed in as {user.email} but this invite is for {invite.email}.
                    Sign out and sign back in with the matching email.
                  </p>
                ) : (
                  <AcceptInviteButton token={token} orgName={orgName} />
                )}
              </CardContent>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
