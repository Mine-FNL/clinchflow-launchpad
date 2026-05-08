import { Workflow } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { data: flows } = await supabase
    .from("onboarding_flows")
    .select("id, name, description, is_published, app_id")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Onboarding flows</h1>
        <p className="mt-1 text-muted-foreground">
          Reusable checklists and welcome sequences scoped per app. Track progress per contact and
          per step.
        </p>
      </div>

      {!flows || flows.length === 0 ? (
        <EmptyState
          icon={Workflow}
          title="No flows yet"
          description="Build a checklist-style onboarding flow your apps can drop in."
          actionLabel="New flow"
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {flows.map((flow) => (
            <li key={flow.id} className="rounded-lg border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{flow.name}</p>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                  {flow.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{flow.description ?? "—"}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
