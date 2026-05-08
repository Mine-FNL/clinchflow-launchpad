import { Squircle } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { createClient } from "@/lib/supabase/server";

export default async function AppsPage() {
  const supabase = await createClient();
  const { data: apps } = await supabase
    .from("apps")
    .select("id, name, slug, description, is_active")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Apps</h1>
        <p className="mt-1 text-muted-foreground">
          Each product you run outreach for. Apps scope contacts, campaigns, and onboarding flows.
        </p>
      </div>

      {!apps || apps.length === 0 ? (
        <EmptyState
          icon={Squircle}
          title="No apps yet"
          description="Register your first app to start running outreach and onboarding."
          actionLabel="Add app"
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {apps.map((app) => (
            <li key={app.id} className="rounded-lg border bg-card p-5">
              <p className="font-semibold">{app.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{app.description ?? app.slug}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
