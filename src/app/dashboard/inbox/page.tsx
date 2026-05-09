import Link from "next/link";
import { Inbox } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { formatDate } from "@/lib/utils";
import { stripQuotedReply } from "@/lib/email/strip-quoted";

interface ReplyRow {
  id: string;
  subject: string | null;
  body: string | null;
  sent_at: string | null;
  campaign_id: string | null;
  contact_id: string;
  contacts:
    | { email: string | null; first_name: string | null; last_name: string | null }
    | { email: string | null; first_name: string | null; last_name: string | null }[]
    | null;
  campaigns: { name: string } | { name: string }[] | null;
}

function unwrap<T>(value: T | T[] | null | undefined): T | null {
  if (value == null) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export default async function InboxPage() {
  const org = await getCurrentOrg();
  if (!org) {
    return (
      <p className="text-sm text-muted-foreground">
        No workspace found. Apply the migrations and try again.
      </p>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("messages")
    .select(
      "id, subject, body, sent_at, campaign_id, contact_id, contacts(email, first_name, last_name), campaigns(name)",
    )
    .eq("organization_id", org.id)
    .eq("direction", "inbound")
    .order("sent_at", { ascending: false, nullsFirst: false })
    .limit(50);

  const replies = (data ?? []) as ReplyRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Inbox</h1>
        <p className="mt-1 text-muted-foreground">
          Replies from every campaign in {org.name}. Replies pause the sender&apos;s sequence
          automatically — follow up here.
        </p>
      </div>

      {replies.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No replies yet"
          description="Replies will appear here as soon as Resend Inbound delivers them. Configure the inbound webhook in Resend to wire it up."
        />
      ) : (
        <div className="space-y-3">
          {replies.map((reply) => {
            const contact = unwrap(reply.contacts);
            const campaign = unwrap(reply.campaigns);
            const fullName = contact
              ? [contact.first_name, contact.last_name].filter(Boolean).join(" ")
              : "";
            const sender = fullName
              ? `${fullName} <${contact?.email ?? "?"}>`
              : (contact?.email ?? "Unknown sender");
            return (
              <Card key={reply.id}>
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <CardTitle className="text-base">{reply.subject ?? "(no subject)"}</CardTitle>
                    <span className="text-xs text-muted-foreground">
                      {reply.sent_at ? formatDate(reply.sent_at) : "—"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {sender}
                    {campaign?.name && reply.campaign_id ? (
                      <>
                        {" · "}
                        <Link
                          href={`/dashboard/campaigns/${reply.campaign_id}`}
                          className="hover:underline"
                        >
                          {campaign.name}
                        </Link>
                      </>
                    ) : null}
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-line text-sm">
                    {stripQuotedReply(reply.body) || reply.body || "(empty body)"}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
