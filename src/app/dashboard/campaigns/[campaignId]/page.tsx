import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { formatDate } from "@/lib/utils";

interface MessageRow {
  id: string;
  status: string;
  subject: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  opened_at: string | null;
  replied_at: string | null;
  contact_id: string;
  contacts: { email: string | null } | { email: string | null }[] | null;
}

const STATUSES = [
  "queued",
  "sent",
  "delivered",
  "opened",
  "clicked",
  "replied",
  "bounced",
  "failed",
] as const;

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = await params;
  const org = await getCurrentOrg();
  if (!org) notFound();

  const supabase = await createClient();
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id, name, channel, status, app_id, created_at, apps(name)")
    .eq("id", campaignId)
    .eq("organization_id", org.id)
    .maybeSingle();

  if (!campaign) notFound();

  const [{ data: enrolled }, { data: statusRows }, { data: messages }] = await Promise.all([
    supabase
      .from("campaign_enrollments")
      .select("id", { count: "exact", head: true })
      .eq("campaign_id", campaign.id),
    supabase.from("messages").select("status").eq("campaign_id", campaign.id),
    supabase
      .from("messages")
      .select(
        "id, status, subject, sent_at, delivered_at, opened_at, replied_at, contact_id, contacts(email)",
      )
      .eq("campaign_id", campaign.id)
      .order("sent_at", { ascending: false, nullsFirst: false })
      .limit(50),
  ]);

  const statusCount = new Map<string, number>();
  for (const row of statusRows ?? []) {
    const status = (row as { status: string }).status;
    statusCount.set(status, (statusCount.get(status) ?? 0) + 1);
  }

  const totalSent = STATUSES.filter((s) => s !== "queued" && s !== "failed").reduce(
    (acc, s) => acc + (statusCount.get(s) ?? 0),
    0,
  );

  const deliverableHits = ["delivered", "opened", "clicked", "replied"].reduce(
    (acc, s) => acc + (statusCount.get(s) ?? 0),
    0,
  );
  const openHits = ["opened", "clicked", "replied"].reduce(
    (acc, s) => acc + (statusCount.get(s) ?? 0),
    0,
  );

  const enrolledCount =
    typeof (enrolled as unknown as { count?: number })?.count === "number"
      ? (enrolled as unknown as { count: number }).count
      : (enrolled?.length ?? 0);

  const stats = [
    { label: "Enrolled", value: enrolledCount },
    { label: "Sent", value: totalSent },
    { label: "Delivered", value: deliverableHits },
    { label: "Opened", value: openHits },
    { label: "Clicked", value: statusCount.get("clicked") ?? 0 },
    { label: "Replied", value: statusCount.get("replied") ?? 0 },
    { label: "Bounced", value: statusCount.get("bounced") ?? 0 },
    { label: "Failed", value: statusCount.get("failed") ?? 0 },
  ];

  const appName = Array.isArray(campaign.apps)
    ? (campaign.apps[0] as { name?: string } | undefined)?.name
    : (campaign.apps as { name?: string } | null)?.name;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard/campaigns" className="text-sm text-muted-foreground hover:underline">
          ← All campaigns
        </Link>
        <div className="mt-2 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{campaign.name}</h1>
            <p className="mt-1 text-sm capitalize text-muted-foreground">
              {campaign.channel} · {appName ?? "—"} · created {formatDate(campaign.created_at)}
            </p>
          </div>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs capitalize text-secondary-foreground">
            {campaign.status}
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-semibold">Recent messages</h2>
        <p className="text-sm text-muted-foreground">
          Status updates flow in via the Resend webhook (`/api/webhooks/resend`).
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border bg-card">
          {(messages ?? []).length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">No sends yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Recipient</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last update</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {((messages ?? []) as MessageRow[]).map((msg) => {
                  const contactRaw = msg.contacts;
                  const contact = Array.isArray(contactRaw)
                    ? (contactRaw[0] as { email?: string | null } | undefined)
                    : (contactRaw as { email?: string | null } | null);
                  const lastUpdate =
                    msg.replied_at ?? msg.opened_at ?? msg.delivered_at ?? msg.sent_at;
                  return (
                    <tr key={msg.id}>
                      <td className="px-4 py-3 font-medium">{contact?.email ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">{msg.subject ?? "—"}</td>
                      <td className="px-4 py-3 capitalize text-muted-foreground">{msg.status}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {lastUpdate ? formatDate(lastUpdate) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
