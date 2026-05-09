import Link from "next/link";
import { Mail } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

import { NewCampaignForm } from "./new-campaign-form";

export default async function CampaignsPage() {
  const org = await getCurrentOrg();
  if (!org) {
    return (
      <p className="text-sm text-muted-foreground">
        No workspace found. Apply the migrations and try again.
      </p>
    );
  }

  const supabase = await createClient();
  const [{ data: campaigns }, { data: apps }, { data: stats }] = await Promise.all([
    supabase
      .from("campaigns")
      .select("id, name, channel, status, app_id, created_at")
      .eq("organization_id", org.id)
      .order("created_at", { ascending: false }),
    supabase.from("apps").select("id, name").eq("organization_id", org.id).order("name"),
    supabase.rpc("list_campaign_stats", { p_org: org.id }),
  ]);

  const appOptions = (apps ?? []).map((a) => ({ id: a.id as string, name: a.name as string }));
  const appNameById = new Map(appOptions.map((a) => [a.id, a.name]));

  type CampaignStat = { campaign_id: string; sent_count: number; reply_count: number };
  const statsByCampaign = new Map<string, { sent: number; replies: number }>();
  for (const row of (stats ?? []) as CampaignStat[]) {
    statsByCampaign.set(row.campaign_id, {
      sent: Number(row.sent_count) || 0,
      replies: Number(row.reply_count) || 0,
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
        <p className="mt-1 text-muted-foreground">
          Multi-step email sequences. Create a draft, build the sequence, then launch — the cron
          fires due steps every five minutes.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,420px)]">
        <div>
          {!campaigns || campaigns.length === 0 ? (
            <EmptyState
              icon={Mail}
              title="No campaigns yet"
              description="Create a draft on the right, add steps, then launch when you're ready."
            />
          ) : (
            <ul className="grid gap-3">
              {campaigns.map((campaign) => {
                const stat = statsByCampaign.get(campaign.id) ?? { sent: 0, replies: 0 };
                return (
                  <li key={campaign.id}>
                    <Link
                      href={`/dashboard/campaigns/${campaign.id}`}
                      className="block rounded-lg border bg-card p-5 transition-colors hover:border-primary/40"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold">{campaign.name}</p>
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs capitalize text-secondary-foreground">
                          {campaign.status}
                        </span>
                      </div>
                      <p className="mt-1 text-sm capitalize text-muted-foreground">
                        {campaign.channel} · {appNameById.get(campaign.app_id) ?? "—"}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">{stat.sent}</span> sent ·{" "}
                        <span className="font-medium text-foreground">{stat.replies}</span>{" "}
                        {stat.replies === 1 ? "reply" : "replies"}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>New draft</CardTitle>
          </CardHeader>
          <CardContent>
            <NewCampaignForm apps={appOptions} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
