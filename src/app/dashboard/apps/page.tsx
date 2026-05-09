import { Squircle } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

import { AppRow } from "./app-row";
import { NewAppForm } from "./new-app-form";

interface AppRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  website_url: string | null;
  logo_url: string | null;
  is_active: boolean;
}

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
    .select("id, name, slug, description, website_url, logo_url, is_active")
    .eq("organization_id", org.id)
    .order("created_at", { ascending: false });

  const rows = (apps ?? []) as AppRecord[];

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
          {rows.length === 0 ? (
            <EmptyState
              icon={Squircle}
              title="No apps yet"
              description="Add your first app on the right to start running outreach and onboarding."
            />
          ) : (
            <ul className="grid gap-3">
              {rows.map((app) => (
                <AppRow key={app.id} app={app} />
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
