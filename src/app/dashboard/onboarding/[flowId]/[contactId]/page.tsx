import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { formatDate } from "@/lib/utils";

interface StepRow {
  id: string;
  step_order: number;
  kind: string;
  title: string;
  body: string | null;
}

interface ProgressRow {
  step_id: string;
  state: "pending" | "in_progress" | "completed" | "skipped";
  updated_at: string;
  completed_at: string | null;
}

export default async function ContactProgressPage({
  params,
}: {
  params: Promise<{ flowId: string; contactId: string }>;
}) {
  const { flowId, contactId } = await params;
  const org = await getCurrentOrg();
  if (!org) notFound();

  const supabase = await createClient();
  const { data: flow } = await supabase
    .from("onboarding_flows")
    .select("id, name")
    .eq("id", flowId)
    .eq("organization_id", org.id)
    .maybeSingle();
  if (!flow) notFound();

  const { data: contact } = await supabase
    .from("contacts")
    .select("id, email, first_name, last_name, status")
    .eq("id", contactId)
    .eq("organization_id", org.id)
    .maybeSingle();
  if (!contact) notFound();

  const [{ data: stepsData }, { data: progressData }] = await Promise.all([
    supabase
      .from("onboarding_steps")
      .select("id, step_order, kind, title, body")
      .eq("flow_id", flow.id)
      .order("step_order", { ascending: true }),
    supabase
      .from("onboarding_progress")
      .select("step_id, state, updated_at, completed_at")
      .eq("flow_id", flow.id)
      .eq("contact_id", contact.id),
  ]);

  const steps = (stepsData ?? []) as StepRow[];
  const progressByStep = new Map<string, ProgressRow>();
  for (const row of (progressData ?? []) as ProgressRow[]) {
    progressByStep.set(row.step_id, row);
  }

  const completedCount = Array.from(progressByStep.values()).filter(
    (row) => row.state === "completed",
  ).length;
  const fullName =
    [contact.first_name, contact.last_name].filter(Boolean).join(" ") || contact.email || "Contact";

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/dashboard/onboarding/${flow.id}`}
          className="text-sm text-muted-foreground hover:underline"
        >
          ← {flow.name}
        </Link>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{fullName}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {contact.email ?? "(no email)"}
              {" · "}
              <span className="capitalize">{contact.status}</span>
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            {completedCount} / {steps.length} steps complete
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {steps.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              This flow has no steps yet.
            </CardContent>
          </Card>
        ) : (
          steps.map((step) => {
            const progress = progressByStep.get(step.id);
            const state = progress?.state ?? "pending";
            const isComplete = state === "completed";
            const isSkipped = state === "skipped";
            return (
              <Card key={step.id} className={isComplete ? "border-primary/40" : undefined}>
                <CardHeader className="flex-row items-start gap-3 space-y-0">
                  {isComplete ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  ) : (
                    <Circle
                      className={
                        isSkipped
                          ? "mt-0.5 h-5 w-5 shrink-0 text-muted-foreground/50"
                          : "mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                      }
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      Step {step.step_order} · {step.kind.replace(/_/g, " ")} ·{" "}
                      <span className={isComplete ? "text-primary" : undefined}>{state}</span>
                    </p>
                    <CardTitle className="text-base">{step.title}</CardTitle>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {progress?.completed_at
                      ? `Completed ${formatDate(progress.completed_at)}`
                      : progress?.updated_at
                        ? `Updated ${formatDate(progress.updated_at)}`
                        : "Not started"}
                  </span>
                </CardHeader>
                {step.body ? (
                  <CardContent className="ps-12">
                    <p className="whitespace-pre-line text-sm text-muted-foreground">{step.body}</p>
                  </CardContent>
                ) : null}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
