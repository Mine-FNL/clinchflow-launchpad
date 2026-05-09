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

  const [{ data: steps }, { data: app }, { data: contacts }, { data: progressRows }] =
    await Promise.all([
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
      // Progress rows for this flow, joined to the contact so we can render
      // a "who's where" table without a second roundtrip.
      supabase
        .from("onboarding_progress")
        .select("contact_id, state, updated_at, contacts(email, first_name, last_name)")
        .eq("flow_id", flow.id)
        .limit(500),
    ]);

  interface ProgressJoin {
    contact_id: string;
    state: "pending" | "in_progress" | "completed" | "skipped";
    updated_at: string;
    contacts:
      | { email: string | null; first_name: string | null; last_name: string | null }
      | { email: string | null; first_name: string | null; last_name: string | null }[]
      | null;
  }

  function unwrapContact<T>(value: T | T[] | null | undefined): T | null {
    if (value == null) return null;
    return Array.isArray(value) ? (value[0] ?? null) : value;
  }

  // Group progress rows by contact: count how many are completed and find
  // the most recent activity. Render the contacts ordered by recency so
  // the most active people show up first.
  const totalSteps = (steps ?? []).length;
  const byContact = new Map<
    string,
    {
      contact_id: string;
      label: string;
      completed: number;
      lastUpdated: string;
    }
  >();
  for (const row of (progressRows ?? []) as ProgressJoin[]) {
    const contact = unwrapContact(row.contacts);
    const label =
      [contact?.first_name, contact?.last_name].filter(Boolean).join(" ") ||
      contact?.email ||
      "(no email)";
    const existing = byContact.get(row.contact_id);
    const completedDelta = row.state === "completed" ? 1 : 0;
    if (existing) {
      existing.completed += completedDelta;
      if (row.updated_at > existing.lastUpdated) existing.lastUpdated = row.updated_at;
    } else {
      byContact.set(row.contact_id, {
        contact_id: row.contact_id,
        label,
        completed: completedDelta,
        lastUpdated: row.updated_at,
      });
    }
  }
  const progressList = Array.from(byContact.values()).sort((a, b) =>
    b.lastUpdated.localeCompare(a.lastUpdated),
  );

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

      <div>
        <h2 className="text-lg font-semibold">Contact progress</h2>
        <p className="text-sm text-muted-foreground">
          Updated as contacts walk through the public viewer. Most-recently active first.
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border bg-card">
          {progressList.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No contact has interacted with this flow yet. Share an{" "}
              <code>/o/&#123;token&#125;</code> link to get started.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Steps complete</th>
                  <th className="px-4 py-3">Last activity</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {progressList.map((row) => {
                  const completion =
                    totalSteps === 0 ? 0 : Math.round((row.completed / totalSteps) * 100);
                  return (
                    <tr key={row.contact_id}>
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={`/dashboard/onboarding/${flow.id}/${row.contact_id}`}
                          className="hover:underline"
                        >
                          {row.label}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <div className="flex items-center gap-3">
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-primary transition-all"
                              style={{ width: `${completion}%` }}
                            />
                          </div>
                          <span>
                            {row.completed} / {totalSteps}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(row.lastUpdated).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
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
