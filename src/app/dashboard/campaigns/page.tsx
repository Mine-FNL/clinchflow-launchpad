import { Mail } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { createClient } from "@/lib/supabase/server";

export default async function CampaignsPage() {
  const supabase = await createClient();
  const { data: campaigns } = await supabase
    .from("campaigns")
    .select("id, name, channel, status, app_id")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
        <p className="mt-1 text-muted-foreground">
          Multi-step outreach sequences across email, LinkedIn, and SMS.
        </p>
      </div>

      {!campaigns || campaigns.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No campaigns yet"
          description="Create a campaign, draft your sequence, and enroll contacts to start outreach."
          actionLabel="New campaign"
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {campaigns.map((campaign) => (
            <li key={campaign.id} className="rounded-lg border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{campaign.name}</p>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs capitalize text-secondary-foreground">
                  {campaign.status}
                </span>
              </div>
              <p className="mt-1 text-sm capitalize text-muted-foreground">{campaign.channel}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
