import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

import { AddStepForm } from "./add-step-form";
import { DeleteFlowButton } from "./delete-flow-button";
import { DeleteStepButton } from "./delete-step-button";
import { MoveStepButtons } from "./move-step-buttons";
import { PublishToggle } from "./publish-toggle";
import { ShareLinkPanel } from "./share-link-panel";

export default async function FlowDetailPage({ params }: { params: Promise<{ flowId: string }> }) {
  const { flowId } = await params;
  const org = await getCurrentOrg();
  if (!org) notFound();

  const supabase = await createClient();
  const { data: flow } = await supabase
    .from("onboarding_flows")
    .select("id, name, description, is_published, app_id")
    .eq("id", flowId)
    .eq("organization_id", org.id)
    .maybeSingle();

  if (!flow) notFound();

  const [{ data: steps }, { data: app }, { data: contacts }] = await Promise.all([
    supabase
      .from("onboarding_steps")
      .select("id, step_order, kind, title, body, cta_label, cta_url")
      .eq("flow_id", flow.id)
      .order("step_order", { ascending: true }),
    supabase.from("apps").select("name").eq("id", flow.app_id).maybeSingle(),
    supabase
      .from("contacts")
      .select("id, email, first_name, last_name")
      .eq("organization_id", org.id)
      .eq("app_id", flow.app_id)
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/dashboard/onboarding"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← All flows
        </Link>
        <div className="mt-2 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{flow.name}</h1>
            <p className="mt-1 text-muted-foreground">
              {flow.description ?? `Flow for ${app?.name ?? "—"}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <PublishToggle flowId={flow.id} published={flow.is_published} />
            <DeleteFlowButton flowId={flow.id} flowName={flow.name} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,360px)]">
        <div className="space-y-3">
          {(steps ?? []).length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No steps yet. Add the first one on the right.
              </CardContent>
            </Card>
          ) : (
            (steps ?? []).map((step, index, arr) => (
              <div key={step.id} className="rounded-lg border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <MoveStepButtons
                      stepId={step.id}
                      flowId={flow.id}
                      isFirst={index === 0}
                      isLast={index === arr.length - 1}
                    />
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        Step {step.step_order} · {step.kind.replace(/_/g, " ")}
                      </p>
                      <p className="mt-1 font-semibold">{step.title}</p>
                      {step.body ? (
                        <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                          {step.body}
                        </p>
                      ) : null}
                      {step.cta_url ? (
                        <p className="mt-2 text-xs text-primary">
                          {step.cta_label ?? "CTA"} → {step.cta_url}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <DeleteStepButton stepId={step.id} flowId={flow.id} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Add step</CardTitle>
            </CardHeader>
            <CardContent>
              <AddStepForm flowId={flow.id} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Share with a contact</CardTitle>
            </CardHeader>
            <CardContent>
              <ShareLinkPanel
                contacts={(contacts ?? []).map((c) => ({
                  id: c.id as string,
                  label:
                    [c.first_name, c.last_name].filter(Boolean).join(" ") ||
                    (c.email as string) ||
                    "(no email)",
                }))}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
