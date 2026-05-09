import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { getAppUrl } from "@/lib/env";
import { formatDate } from "@/lib/utils";

import { CopyInviteLink } from "./copy-invite-link";
import { InviteForm } from "./invite-form";
import { RevokeInviteButton } from "./revoke-invite-button";
import { SettingsForm } from "./settings-form";

interface InviteRow {
  id: string;
  token: string;
  email: string | null;
  role: "owner" | "admin" | "member";
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

interface MemberRow {
  user_id: string;
  email: string | null;
  role: "owner" | "admin" | "member";
  created_at: string;
}

function inviteState(row: InviteRow): "pending" | "accepted" | "revoked" | "expired" {
  if (row.revoked_at) return "revoked";
  if (row.accepted_at) return "accepted";
  if (new Date(row.expires_at) < new Date()) return "expired";
  return "pending";
}

export default async function SettingsPage() {
  const org = await getCurrentOrg();
  if (!org) {
    return (
      <p className="text-sm text-muted-foreground">
        No workspace found. Apply the migrations and try again.
      </p>
    );
  }

  const supabase = await createClient();
  const [{ data: row }, { data: invitesData }, { data: membersData }] = await Promise.all([
    supabase
      .from("organizations")
      .select(
        "name, mailing_address, support_email, brand_color, send_window_start_hour, send_window_end_hour, send_window_timezone, send_window_days",
      )
      .eq("id", org.id)
      .maybeSingle(),
    supabase
      .from("organization_invites")
      .select("id, token, email, role, expires_at, accepted_at, revoked_at, created_at")
      .eq("organization_id", org.id)
      .order("created_at", { ascending: false }),
    supabase.rpc("list_org_members", { p_org: org.id }),
  ]);

  const canEdit = org.role === "owner" || org.role === "admin";
  const invites = (invitesData ?? []) as InviteRow[];
  const members = (membersData ?? []) as MemberRow[];

  const pendingInvites = invites.filter((row) => inviteState(row) === "pending");
  const pastInvites = invites.filter((row) => inviteState(row) !== "pending");
  const baseUrl = getAppUrl();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Workspace settings</h1>
        <p className="mt-1 text-muted-foreground">
          Identity, sender details, and the legal footer attached to every outbound email.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>
            {canEdit
              ? "Visible to teammates and used in the email footer for compliance."
              : "Read-only — only owners and admins can change workspace settings."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm
            initialName={row?.name ?? org.name}
            initialMailingAddress={row?.mailing_address ?? ""}
            initialSupportEmail={row?.support_email ?? ""}
            initialBrandColor={row?.brand_color ?? ""}
            initialStartHour={row?.send_window_start_hour ?? null}
            initialEndHour={row?.send_window_end_hour ?? null}
            initialTimezone={row?.send_window_timezone ?? ""}
            initialDays={row?.send_window_days ?? ""}
            canEdit={canEdit}
          />
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Team</CardTitle>
          <CardDescription>
            {canEdit
              ? "Invite teammates by email or share an open link. Roles: members can use the workspace; admins can edit settings; owners can promote other owners."
              : "Members of this workspace."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {members.length} {members.length === 1 ? "member" : "members"}
            </p>
            <ul className="mt-2 divide-y rounded-md border bg-card text-sm">
              {members.map((member) => (
                <li
                  key={member.user_id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <span className="truncate font-medium">
                    {member.email ?? <span className="font-mono text-xs">{member.user_id}</span>}
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs capitalize text-secondary-foreground">
                    {member.role}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {canEdit ? (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Invite a teammate
              </p>
              <InviteForm canInviteOwner={org.role === "owner"} />
            </div>
          ) : null}

          {pendingInvites.length > 0 ? (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Pending invites
              </p>
              <ul className="divide-y rounded-md border bg-card">
                {pendingInvites.map((invite) => (
                  <li
                    key={invite.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{invite.email ?? "Open link"}</p>
                      <p className="text-xs text-muted-foreground">
                        {invite.role} · expires {formatDate(invite.expires_at)}
                      </p>
                    </div>
                    {canEdit ? (
                      <div className="flex items-center gap-1">
                        <CopyInviteLink url={`${baseUrl}/invite/${invite.token}`} />
                        <RevokeInviteButton inviteId={invite.id} />
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {pastInvites.length > 0 ? (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                History
              </p>
              <ul className="divide-y rounded-md border bg-card">
                {pastInvites.map((invite) => (
                  <li
                    key={invite.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{invite.email ?? "Open link"}</p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {inviteState(invite)} · {formatDate(invite.created_at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
