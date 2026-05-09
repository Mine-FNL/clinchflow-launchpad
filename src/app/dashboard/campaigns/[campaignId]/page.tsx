import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { formatDate } from "@/lib/utils";
import { renderPreview, type OrgFooterContext } from "@/lib/email/render";
import { stripQuotedReply } from "@/lib/email/strip-quoted";
import { normalizeBrandColor } from "@/lib/brand";
import { getAppUrl } from "@/lib/env";

import { AddStepForm } from "./add-step-form";
import { CampaignControls } from "./campaign-controls";
import { DeleteStepButton } from "./delete-step-button";
import { MoveStepButtons } from "./move-step-buttons";
import { StepPreview } from "./step-preview";
import { TemplatePicker } from "./template-picker";
import { DuplicateCampaignButton } from "./duplicate-button";
import { TestSendForm } from "./test-send-form";

interface CampaignRow {
  id: string;
  name: string;
  description: string | null;
  channel: string;
  status: "draft" | "active" | "paused" | "archived";
  app_id: string;
  created_at: string;
  apps: { name: string } | { name: string }[] | null;
}

interface StepRow {
  id: string;
  step_order: number;
  delay_hours: number;
  subject: string | null;
  body: string;
}

interface MessageRow {
  id: string;
  status: string;
  subject: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  opened_at: string | null;
  replied_at: string | null;
  contact_id: string;
  contacts: { email: string | null } | { email: string | null }[] | null;
}

interface ReplyRow {
  id: string;
  subject: string | null;
  body: string | null;
  sent_at: string | null;
  contact_id: string;
  contacts:
    | { email: string | null; first_name: string | null; last_name: string | null }
    | { email: string | null; first_name: string | null; last_name: string | null }[]
    | null;
}

function unwrapContact<T>(value: T | T[] | null | undefined): T | null {
  if (value == null) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

const COUNTING_STATUSES = ["sent", "delivered", "opened", "clicked", "replied"];

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = await params;
  const org = await getCurrentOrg();
  if (!org) notFound();

  const supabase = await createClient();
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id, name, description, channel, status, app_id, created_at, apps(name)")
    .eq("id", campaignId)
    .eq("organization_id", org.id)
    .maybeSingle<CampaignRow>();

  if (!campaign) notFound();

  const [
    { data: steps },
    { count: enrolledCount },
    { data: statusRows },
    { data: messages },
    { data: replies },
    { data: orgRow },
  ] = await Promise.all([
    supabase
      .from("campaign_steps")
      .select("id, step_order, delay_hours, subject, body")
      .eq("campaign_id", campaign.id)
      .order("step_order", { ascending: true }),
    supabase
      .from("campaign_enrollments")
      .select("id", { count: "exact", head: true })
      .eq("campaign_id", campaign.id),
    supabase.from("messages").select("status").eq("campaign_id", campaign.id),
    supabase
      .from("messages")
      .select(
        "id, status, subject, sent_at, delivered_at, opened_at, replied_at, contact_id, contacts(email)",
      )
      .eq("campaign_id", campaign.id)
      .order("sent_at", { ascending: false, nullsFirst: false })
      .limit(50),
    supabase
      .from("messages")
      .select("id, subject, body, sent_at, contact_id, contacts(email, first_name, last_name)")
      .eq("campaign_id", campaign.id)
      .eq("direction", "inbound")
      .order("sent_at", { ascending: false, nullsFirst: false })
      .limit(25),
    supabase
      .from("organizations")
      .select("name, mailing_address, support_email, brand_color")
      .eq("id", org.id)
      .maybeSingle(),
  ]);

  const orgFooter: OrgFooterContext = {
    name: (orgRow as { name?: string } | null)?.name ?? org.name,
    mailingAddress: (orgRow as { mailing_address?: string | null } | null)?.mailing_address ?? "",
    supportEmail: (orgRow as { support_email?: string | null } | null)?.support_email ?? null,
  };
  const accent = normalizeBrandColor(
    (orgRow as { brand_color?: string | null } | null)?.brand_color ?? null,
  );
  const previewUnsubscribeUrl = `${getAppUrl()}/u/preview-token`;

  const {
    data: { user: currentUser },
  } = await supabase.auth.getUser();
  const testSendDefaultRecipient = currentUser?.email ?? "";

  const statusCount = new Map<string, number>();
  for (const row of statusRows ?? []) {
    const status = (row as { status: string }).status;
    statusCount.set(status, (statusCount.get(status) ?? 0) + 1);
  }

  const sent = COUNTING_STATUSES.reduce((acc, s) => acc + (statusCount.get(s) ?? 0), 0);
  const delivered = ["delivered", "opened", "clicked", "replied"].reduce(
    (acc, s) => acc + (statusCount.get(s) ?? 0),
    0,
  );
  const opened = ["opened", "clicked", "replied"].reduce(
    (acc, s) => acc + (statusCount.get(s) ?? 0),
    0,
  );

  const stats = [
    { label: "Enrolled", value: enrolledCount ?? 0 },
    { label: "Sent", value: sent },
    { label: "Delivered", value: delivered },
    { label: "Opened", value: opened },
    { label: "Clicked", value: statusCount.get("clicked") ?? 0 },
    { label: "Replied", value: statusCount.get("replied") ?? 0 },
    { label: "Bounced", value: statusCount.get("bounced") ?? 0 },
    { label: "Failed", value: statusCount.get("failed") ?? 0 },
  ];

  const appName = Array.isArray(campaign.apps)
    ? (campaign.apps[0] as { name?: string } | undefined)?.name
    : (campaign.apps as { name?: string } | null)?.name;

  const stepRows = ((steps ?? []) as StepRow[]).map((step) => ({
    ...step,
    preview: renderPreview({
      subject: step.subject,
      body: step.body,
      org: orgFooter,
      accent,
      unsubscribeUrl: previewUnsubscribeUrl,
    }),
  }));
  const messageRows = (messages ?? []) as MessageRow[];
  const replyRows = (replies ?? []) as ReplyRow[];
  const canEditSteps = campaign.status === "draft" || campaign.status === "paused";

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard/campaigns" className="text-sm text-muted-foreground hover:underline">
          ← All campaigns
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{campaign.name}</h1>
            <p className="mt-1 text-sm capitalize text-muted-foreground">
              {campaign.channel} · {appName ?? "—"} · created {formatDate(campaign.created_at)}
            </p>
            {campaign.description ? (
              <p className="mt-2 text-sm text-muted-foreground">{campaign.description}</p>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs capitalize text-secondary-foreground">
              {campaign.status}
            </span>
            <DuplicateCampaignButton campaignId={campaign.id} />
          </div>
        </div>
      </div>

      <CampaignControls
        campaignId={campaign.id}
        status={campaign.status}
        hasSteps={stepRows.length > 0}
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,360px)]">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Sequence</h2>
            <p className="text-xs text-muted-foreground">
              {stepRows.length} {stepRows.length === 1 ? "step" : "steps"}
            </p>
          </div>
          {stepRows.length === 0 ? (
            canEditSteps ? (
              <TemplatePicker campaignId={campaign.id} />
            ) : (
              <Card>
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No steps yet.
                </CardContent>
              </Card>
            )
          ) : (
            stepRows.map((step, index) => (
              <Card key={step.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2">
                      {canEditSteps ? (
                        <MoveStepButtons
                          stepId={step.id}
                          campaignId={campaign.id}
                          isFirst={index === 0}
                          isLast={index === stepRows.length - 1}
                        />
                      ) : null}
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          Step {step.step_order}{" "}
                          {step.delay_hours > 0
                            ? `· wait ${step.delay_hours}h`
                            : "· send immediately"}
                        </p>
                        <CardTitle className="text-base">
                          {step.subject ?? "(no subject)"}
                        </CardTitle>
                      </div>
                    </div>
                    {canEditSteps ? (
                      <DeleteStepButton stepId={step.id} campaignId={campaign.id} />
                    ) : null}
                  </div>
                </CardHeader>
                <CardContent>
                  <StepPreview
                    bodyText={step.body}
                    previewSubject={step.preview.subject}
                    previewHtml={step.preview.html}
                  />
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="space-y-6">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Add step</CardTitle>
              <CardDescription>
                {canEditSteps
                  ? "Use {{first_name}} / {{last_name}} / {{email}} / {{company}} for personalisation. Compliance footer is auto-injected."
                  : "Pause the campaign to edit steps."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {canEditSteps ? <AddStepForm campaignId={campaign.id} /> : null}
            </CardContent>
          </Card>

          {stepRows.length > 0 ? (
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Test send</CardTitle>
                <CardDescription>
                  Send a one-off rendered copy of step 1 to verify deliverability before enrolling
                  real contacts.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TestSendForm
                  campaignId={campaign.id}
                  defaultRecipient={testSendDefaultRecipient}
                />
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold">Replies</h2>
        <p className="text-sm text-muted-foreground">
          Inbound messages from contacts in this campaign. Replying pauses their sequence
          automatically.
        </p>
        <div className="mt-3 space-y-3">
          {replyRows.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                No replies yet. They&apos;ll appear here as soon as Resend Inbound delivers them.
              </CardContent>
            </Card>
          ) : (
            replyRows.map((reply) => {
              const contact = unwrapContact(reply.contacts);
              const fullName = contact
                ? [contact.first_name, contact.last_name].filter(Boolean).join(" ")
                : "";
              const sender = fullName
                ? `${fullName} <${contact?.email ?? "?"}>`
                : (contact?.email ?? "Unknown sender");
              return (
                <Card key={reply.id}>
                  <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <CardTitle className="text-base">{reply.subject ?? "(no subject)"}</CardTitle>
                      <span className="text-xs text-muted-foreground">
                        {reply.sent_at ? formatDate(reply.sent_at) : "—"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{sender}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-line text-sm">
                      {stripQuotedReply(reply.body) || reply.body || "(empty body)"}
                    </p>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold">Recent messages</h2>
        <p className="text-sm text-muted-foreground">
          Status updates flow in via the Resend webhook (<code>/api/webhooks/resend</code>).
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border bg-card">
          {messageRows.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">No sends yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Recipient</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last update</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {messageRows.map((msg) => {
                  const contactRaw = msg.contacts;
                  const contact = Array.isArray(contactRaw)
                    ? (contactRaw[0] as { email?: string | null } | undefined)
                    : (contactRaw as { email?: string | null } | null);
                  const lastUpdate =
                    msg.replied_at ?? msg.opened_at ?? msg.delivered_at ?? msg.sent_at;
                  return (
                    <tr key={msg.id}>
                      <td className="px-4 py-3 font-medium">{contact?.email ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">{msg.subject ?? "—"}</td>
                      <td className="px-4 py-3 capitalize text-muted-foreground">{msg.status}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {lastUpdate ? formatDate(lastUpdate) : "—"}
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
