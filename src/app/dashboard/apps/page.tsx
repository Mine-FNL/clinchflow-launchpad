import { Squircle } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

import { DeleteAppButton } from "./delete-app-button";
import { NewAppForm } from "./new-app-form";

export default async function AppsPage() {
  const org = await getCurrentOrg();
  if (!org) {
    return (
      <p className="text-sm text-muted-foreground">
        No workspace found. Apply the migrations and try again.
      </p>
    );
  }

  const supabase = await createClient();
  const { data: apps } = await supabase
    .from("apps")
    .select("id, name, slug, description, website_url, is_active")
    .eq("organization_id", org.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Apps</h1>
        <p className="mt-1 text-muted-foreground">
          Each product you run outreach for. Apps scope contacts, campaigns, and onboarding flows.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,360px)]">
        <div>
          {!apps || apps.length === 0 ? (
            <EmptyState
              icon={Squircle}
              title="No apps yet"
              description="Add your first app on the right to start running outreach and onboarding."
            />
          ) : (
            <ul className="grid gap-3">
              {apps.map((app) => (
                <li
                  key={app.id}
                  className="flex items-start justify-between gap-4 rounded-lg border bg-card p-5"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">{app.name}</p>
                    <p className="mt-1 truncate text-sm text-muted-foreground">
                      {app.description ?? app.slug}
                    </p>
                    {app.website_url ? (
                      <a
                        href={app.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-block text-xs text-primary hover:underline"
                      >
                        {app.website_url}
                      </a>
                    ) : null}
                  </div>
                  <DeleteAppButton appId={app.id} appName={app.name} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Add an app</CardTitle>
          </CardHeader>
          <CardContent>
            <NewAppForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
