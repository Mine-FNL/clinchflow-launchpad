import Link from "next/link";
import { Workflow } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

import { NewFlowForm } from "./new-flow-form";

export default async function OnboardingPage() {
  const org = await getCurrentOrg();
  if (!org) {
    return (
      <p className="text-sm text-muted-foreground">
        No workspace found. Apply the migrations and try again.
      </p>
    );
  }

  const supabase = await createClient();
  const [{ data: flows }, { data: apps }] = await Promise.all([
    supabase
      .from("onboarding_flows")
      .select("id, name, description, is_published, app_id")
      .eq("organization_id", org.id)
      .order("created_at", { ascending: false }),
    supabase.from("apps").select("id, name").eq("organization_id", org.id).order("name"),
  ]);

  const appOptions = (apps ?? []).map((a) => ({ id: a.id as string, name: a.name as string }));
  const appNameById = new Map(appOptions.map((a) => [a.id, a.name]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Onboarding flows</h1>
        <p className="mt-1 text-muted-foreground">
          Reusable checklists scoped per app. Once published, share a per-contact
          <code className="mx-1 rounded bg-muted px-1">/o/[token]</code>
          link that tracks step-level progress.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,360px)]">
        <div>
          {!flows || flows.length === 0 ? (
            <EmptyState
              icon={Workflow}
              title="No flows yet"
              description="Create your first flow to start onboarding contacts."
            />
          ) : (
            <ul className="grid gap-3">
              {flows.map((flow) => (
                <li key={flow.id} className="rounded-lg border bg-card p-5">
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/dashboard/onboarding/${flow.id}`}
                      className="font-semibold hover:underline"
                    >
                      {flow.name}
                    </Link>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                      {flow.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {flow.description ?? appNameById.get(flow.app_id) ?? "—"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>New flow</CardTitle>
          </CardHeader>
          <CardContent>
            <NewFlowForm apps={appOptions} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
