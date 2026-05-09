import { notFound } from "next/navigation";
import { CheckCircle2, Circle, Rocket } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeBrandColor } from "@/lib/brand";
import { dirFor, getDictionary, getLang, type Lang } from "@/lib/i18n";

import { StepActions } from "./step-actions";

interface ContactRow {
  id: string;
  organization_id: string;
  app_id: string | null;
  email: string | null;
  first_name: string | null;
}

interface FlowRow {
  id: string;
  name: string;
  description: string | null;
  is_published: boolean;
}

interface StepRow {
  id: string;
  step_order: number;
  kind: string;
  title: string;
  body: string | null;
  cta_label: string | null;
  cta_url: string | null;
}

interface ProgressRow {
  step_id: string;
  state: "pending" | "in_progress" | "completed" | "skipped";
}

interface OrgRow {
  name: string;
  brand_color: string | null;
}

export default async function OnboardingViewerPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { token } = await params;
  const sp = await searchParams;
  const lang: Lang = getLang(sp);
  const t = getDictionary(lang);
  const dir = dirFor(lang);
  const admin = createAdminClient();

  const { data: contact } = await admin
    .from("contacts")
    .select("id, organization_id, app_id, email, first_name")
    .eq("onboarding_token", token)
    .maybeSingle<ContactRow>();

  if (!contact || !contact.app_id) notFound();

  const [{ data: flow }, { data: org }, { data: app }] = await Promise.all([
    admin
      .from("onboarding_flows")
      .select("id, name, description, is_published")
      .eq("organization_id", contact.organization_id)
      .eq("app_id", contact.app_id)
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle<FlowRow>(),
    admin
      .from("organizations")
      .select("name, brand_color")
      .eq("id", contact.organization_id)
      .maybeSingle<OrgRow>(),
    admin
      .from("apps")
      .select("name, logo_url")
      .eq("id", contact.app_id)
      .maybeSingle<{ name: string; logo_url: string | null }>(),
  ]);

  if (!flow) notFound();

  const [{ data: stepsData }, { data: progressData }] = await Promise.all([
    admin
      .from("onboarding_steps")
      .select("id, step_order, kind, title, body, cta_label, cta_url")
      .eq("flow_id", flow.id)
      .order("step_order", { ascending: true }),
    admin
      .from("onboarding_progress")
      .select("step_id, state")
      .eq("contact_id", contact.id)
      .eq("flow_id", flow.id),
  ]);

  const steps = (stepsData ?? []) as StepRow[];
  const progress = (progressData ?? []) as ProgressRow[];
  const stateByStep = new Map(progress.map((row) => [row.step_id, row.state]));
  const completedCount = progress.filter((row) => row.state === "completed").length;

  const accent = normalizeBrandColor(org?.brand_color ?? null);

  return (
    <div className="min-h-screen bg-muted/40" dir={dir} lang={lang}>
      <header className="border-b bg-background">
        <div className="container flex h-16 items-center gap-3 font-semibold">
          {app?.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={app.logo_url}
              alt=""
              className="h-7 w-7 shrink-0 rounded-md border bg-background object-contain"
            />
          ) : (
            <Rocket className="h-5 w-5" style={{ color: accent }} />
          )}
          <div className="min-w-0 leading-tight">
            <p className="truncate">{app?.name ?? org?.name ?? "Onboarding"}</p>
            {app?.name && org?.name && app.name !== org.name ? (
              <p className="truncate text-xs font-normal text-muted-foreground">from {org.name}</p>
            ) : null}
          </div>
        </div>
      </header>

      <main className="container max-w-2xl py-12">
        <p className="text-sm text-muted-foreground">
          {t.onboardingGreetingPrefix} {contact.first_name ?? t.onboardingGreetingFallback}{" "}
          {t.onboardingGreetingSuffix}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{flow.name}</h1>
        {flow.description ? <p className="mt-2 text-muted-foreground">{flow.description}</p> : null}

        <p className="mt-6 text-sm text-muted-foreground">
          {t.onboardingProgress(completedCount, steps.length)}
        </p>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: steps.length === 0 ? "0%" : `${(completedCount / steps.length) * 100}%`,
              backgroundColor: accent,
            }}
          />
        </div>

        <div className="mt-8 space-y-3">
          {steps.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                {t.onboardingNoSteps}
              </CardContent>
            </Card>
          ) : (
            steps.map((step) => {
              const state = stateByStep.get(step.id) ?? "pending";
              const isComplete = state === "completed";
              return (
                <Card key={step.id} className={isComplete ? "border-primary/40" : undefined}>
                  <CardHeader className="flex-row items-start gap-3 space-y-0">
                    {isComplete ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {t.onboardingStepLabel(step.step_order)}
                      </p>
                      <CardTitle className="text-base">{step.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 ps-12">
                    {step.body ? (
                      <p className="whitespace-pre-line text-sm text-muted-foreground">
                        {step.body}
                      </p>
                    ) : null}
                    <StepActions
                      token={token}
                      stepId={step.id}
                      state={state}
                      ctaLabel={step.cta_label}
                      ctaUrl={step.cta_url}
                      labels={{
                        markComplete: t.onboardingMarkComplete,
                        markIncomplete: t.onboardingMarkIncomplete,
                      }}
                    />
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
