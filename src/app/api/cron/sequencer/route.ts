import { NextResponse, type NextRequest } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/send";
import {
  buildCompliantFooter,
  renderTemplate,
  textToHtmlParagraphs,
  wrapEmailHtml,
  type OrgFooterContext,
} from "@/lib/email/render";
import { getAppUrl } from "@/lib/env";
import { normalizeBrandColor } from "@/lib/brand";
import { isWithinSendWindow } from "@/lib/send-window";

export const runtime = "nodejs";

const BATCH_SIZE = 100;

interface CampaignJoin {
  id: string;
  organization_id: string;
  app_id: string;
  name: string;
  status: string;
}

interface ContactJoin {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  status: string;
  onboarding_token: string | null;
}

interface DueEnrollmentRow {
  id: string;
  campaign_id: string;
  contact_id: string;
  current_step: number;
  campaigns: CampaignJoin | CampaignJoin[] | null;
  contacts: ContactJoin | ContactJoin[] | null;
}

interface StepRow {
  id: string;
  step_order: number;
  delay_hours: number;
  subject: string | null;
  body: string;
}

interface OrgRow {
  id: string;
  name: string;
  mailing_address: string | null;
  support_email: string | null;
  brand_color: string | null;
  send_window_start_hour: number | null;
  send_window_end_hour: number | null;
  send_window_timezone: string | null;
  send_window_days: string | null;
}

function unwrap<T>(value: T | T[] | null | undefined): T | null {
  if (value == null) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

async function authorize(request: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  if (!auth) return false;
  const expected = `Bearer ${secret}`;
  return auth === expected;
}

export async function GET(request: NextRequest) {
  return handle(request);
}

export async function POST(request: NextRequest) {
  return handle(request);
}

async function handle(request: NextRequest) {
  if (!(await authorize(request))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const baseUrl = getAppUrl();

  const { data: due, error: dueError } = await admin
    .from("campaign_enrollments")
    .select(
      "id, campaign_id, contact_id, current_step, campaigns(id, organization_id, app_id, name, status), contacts(id, email, first_name, last_name, company, status, onboarding_token)",
    )
    .lte("next_send_at", new Date().toISOString())
    .is("paused_at", null)
    .is("completed_at", null)
    .is("unsubscribed_at", null)
    .order("next_send_at", { ascending: true })
    .limit(BATCH_SIZE);

  if (dueError) {
    return NextResponse.json({ error: dueError.message }, { status: 500 });
  }

  const enrollments = (due ?? []) as unknown as DueEnrollmentRow[];

  let processed = 0;
  let sent = 0;
  let completed = 0;
  let skipped = 0;
  let failed = 0;

  // Cache org footer + steps so we don't re-fetch per-enrollment in the same batch.
  const orgCache = new Map<string, OrgRow | null>();
  const stepsCache = new Map<string, StepRow[]>();

  for (const enrollment of enrollments) {
    processed += 1;
    const campaign = unwrap(enrollment.campaigns);
    const contact = unwrap(enrollment.contacts);

    if (!campaign || campaign.status !== "active") {
      // Campaign deleted, paused, or archived — leave the row alone; pausing
      // the campaign is enough to stop further sends.
      skipped += 1;
      continue;
    }

    if (!contact || !contact.email) {
      await admin
        .from("campaign_enrollments")
        .update({ paused_at: new Date().toISOString(), last_error: "missing_contact_or_email" })
        .eq("id", enrollment.id);
      skipped += 1;
      continue;
    }

    if (contact.status === "unsubscribed" || contact.status === "bounced") {
      await admin
        .from("campaign_enrollments")
        .update({ unsubscribed_at: new Date().toISOString() })
        .eq("id", enrollment.id);
      skipped += 1;
      continue;
    }

    // Load steps once per campaign in this batch.
    let steps = stepsCache.get(campaign.id);
    if (!steps) {
      const { data } = await admin
        .from("campaign_steps")
        .select("id, step_order, delay_hours, subject, body")
        .eq("campaign_id", campaign.id)
        .order("step_order", { ascending: true });
      steps = ((data ?? []) as StepRow[]).slice();
      stepsCache.set(campaign.id, steps);
    }

    const nextOrder = enrollment.current_step + 1;
    const step = steps.find((s) => s.step_order === nextOrder);
    if (!step) {
      // No more steps — sequence complete.
      await admin
        .from("campaign_enrollments")
        .update({ completed_at: new Date().toISOString(), next_send_at: null })
        .eq("id", enrollment.id);
      completed += 1;
      continue;
    }

    let org = orgCache.get(campaign.organization_id);
    if (!orgCache.has(campaign.organization_id)) {
      const { data } = await admin
        .from("organizations")
        .select(
          "id, name, mailing_address, support_email, brand_color, send_window_start_hour, send_window_end_hour, send_window_timezone, send_window_days",
        )
        .eq("id", campaign.organization_id)
        .maybeSingle<OrgRow>();
      org = data ?? null;
      orgCache.set(campaign.organization_id, org);
    }

    if (!org || !org.mailing_address) {
      // Org lost its mailing address (or was deleted) — pause to surface to the user.
      await admin
        .from("campaign_enrollments")
        .update({
          paused_at: new Date().toISOString(),
          last_error: "missing_workspace_mailing_address",
        })
        .eq("id", enrollment.id);
      skipped += 1;
      continue;
    }

    // Send window: skip without changing next_send_at when outside the
    // workspace's configured window. The next cron tick during an open
    // window will pick this enrollment up. Don't pause — pausing requires
    // user intervention to resume; this is just a polite delay.
    const windowDecision = isWithinSendWindow(new Date(), {
      start_hour: org.send_window_start_hour,
      end_hour: org.send_window_end_hour,
      timezone: org.send_window_timezone,
      days: org.send_window_days,
    });
    if (!windowDecision.allowed) {
      skipped += 1;
      continue;
    }

    // Mint an onboarding_token if the contact doesn't have one (used for /u/[token]).
    let token = contact.onboarding_token;
    if (!token) {
      const { data: minted, error: tokenError } = await admin.rpc(
        "ensure_contact_onboarding_token",
        { contact: contact.id },
      );
      if (tokenError || !minted) {
        await admin
          .from("campaign_enrollments")
          .update({
            last_error: `token_mint_failed: ${tokenError?.message ?? "unknown"}`,
          })
          .eq("id", enrollment.id);
        failed += 1;
        continue;
      }
      token = minted as string;
    }

    const renderedSubject = step.subject ? renderTemplate(step.subject, contact) : "(no subject)";
    const renderedBody = renderTemplate(step.body, contact);
    const footerCtx: OrgFooterContext = {
      name: org.name,
      mailingAddress: org.mailing_address,
      supportEmail: org.support_email ?? null,
    };
    const unsubscribeUrl = `${baseUrl}/u/${token}`;
    const footer = buildCompliantFooter(footerCtx, unsubscribeUrl);
    const fullText = `${renderedBody}\n${footer.text}`;
    const fullHtml = wrapEmailHtml({
      bodyHtml: textToHtmlParagraphs(renderedBody),
      footerHtml: footer.html,
      brandLine: org.name,
      accent: normalizeBrandColor(org.brand_color),
    });

    const result = await sendEmail({
      to: contact.email,
      subject: renderedSubject,
      html: fullHtml,
      text: fullText,
      replyTo: org.support_email ?? undefined,
      tags: { campaign_id: campaign.id, contact_id: contact.id, step_id: step.id },
    });

    await admin.from("messages").insert({
      organization_id: campaign.organization_id,
      contact_id: contact.id,
      campaign_id: campaign.id,
      campaign_step_id: step.id,
      direction: "outbound",
      channel: "email",
      status: result.ok ? "sent" : "failed",
      subject: renderedSubject,
      body: fullText,
      external_id: result.externalId ?? null,
      sent_at: result.ok ? new Date().toISOString() : null,
    });

    if (!result.ok) {
      await admin
        .from("campaign_enrollments")
        .update({ last_error: result.error ?? "send_failed" })
        .eq("id", enrollment.id);
      failed += 1;
      continue;
    }

    sent += 1;

    // Move contact from "new" to "contacted" only on the first successful send.
    if (contact.status === "new") {
      await admin.from("contacts").update({ status: "contacted" }).eq("id", contact.id);
    }

    // Schedule next step if there's one after this; otherwise mark complete.
    const followingStep = steps.find((s) => s.step_order === nextOrder + 1);
    if (followingStep) {
      const nextSend = new Date(
        Date.now() + followingStep.delay_hours * 60 * 60 * 1000,
      ).toISOString();
      await admin
        .from("campaign_enrollments")
        .update({
          current_step: nextOrder,
          next_send_at: nextSend,
          last_error: null,
        })
        .eq("id", enrollment.id);
    } else {
      await admin
        .from("campaign_enrollments")
        .update({
          current_step: nextOrder,
          next_send_at: null,
          completed_at: new Date().toISOString(),
          last_error: null,
        })
        .eq("id", enrollment.id);
      completed += 1;
    }
  }

  return NextResponse.json({
    ok: true,
    processed,
    sent,
    completed,
    skipped,
    failed,
    batchSize: BATCH_SIZE,
  });
}
