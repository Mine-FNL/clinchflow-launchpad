"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { sendEmail } from "@/lib/email/send";
import { getAppUrl } from "@/lib/env";

export interface CampaignActionResult {
  ok: boolean;
  error?: string;
  campaignId?: string;
  enrolled?: number;
  sent?: number;
  failed?: number;
  skipped?: number;
}

interface ContactRow {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  onboarding_token: string | null;
}

interface OrgFooterContext {
  name: string;
  mailingAddress: string;
  supportEmail: string | null;
}

function renderTemplate(template: string, contact: ContactRow): string {
  return template
    .replaceAll("{{first_name}}", contact.first_name ?? "")
    .replaceAll("{{last_name}}", contact.last_name ?? "")
    .replaceAll("{{email}}", contact.email ?? "")
    .replaceAll("{{company}}", contact.company ?? "");
}

function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function textToHtmlParagraphs(text: string): string {
  return escapeHtml(text)
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replaceAll("\n", "<br />")}</p>`)
    .join("");
}

function buildFooter(
  org: OrgFooterContext,
  unsubscribeUrl: string,
): { text: string; html: string } {
  const supportLine = org.supportEmail ? `Reply or email ${org.supportEmail}.` : "";
  const text = [
    "",
    "—",
    `${org.name}`,
    org.mailingAddress,
    supportLine,
    `Unsubscribe: ${unsubscribeUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0" />
    <p style="color:#6b7280;font-size:12px;line-height:1.5">
      <strong>${escapeHtml(org.name)}</strong><br />
      ${escapeHtml(org.mailingAddress).replaceAll("\n", "<br />")}
      ${
        org.supportEmail
          ? `<br />Reply or email <a href="mailto:${escapeHtml(org.supportEmail)}">${escapeHtml(org.supportEmail)}</a>.`
          : ""
      }
    </p>
    <p style="color:#6b7280;font-size:12px;line-height:1.5">
      Don't want these emails?
      <a href="${escapeHtml(unsubscribeUrl)}">Unsubscribe</a>.
    </p>
  `.trim();

  return { text, html };
}

export async function createAndSendCampaign(formData: FormData): Promise<CampaignActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const appId = String(formData.get("app_id") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const audience = String(formData.get("audience") ?? "all"); // "all" | "new"

  if (!name) return { ok: false, error: "Campaign name is required." };
  if (!appId) return { ok: false, error: "Pick an app for this campaign." };
  if (!subject) return { ok: false, error: "Subject is required." };
  if (!body) return { ok: false, error: "Body is required." };

  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    return {
      ok: false,
      error: "Email provider not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL.",
    };
  }

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();

  // Compliance: mailing address required before any send.
  const { data: orgRow } = await supabase
    .from("organizations")
    .select("name, mailing_address, support_email")
    .eq("id", org.id)
    .maybeSingle();

  if (!orgRow?.mailing_address) {
    return {
      ok: false,
      error:
        "Add a workspace mailing address in Settings before sending. Required by anti-spam law and added to every email footer.",
    };
  }

  const orgFooter: OrgFooterContext = {
    name: orgRow.name,
    mailingAddress: orgRow.mailing_address,
    supportEmail: orgRow.support_email ?? null,
  };

  // 1. Create campaign + step.
  const { data: campaign, error: campaignError } = await supabase
    .from("campaigns")
    .insert({
      organization_id: org.id,
      app_id: appId,
      name,
      channel: "email",
      status: "active",
    })
    .select("id")
    .single();

  if (campaignError || !campaign) {
    return { ok: false, error: campaignError?.message ?? "Couldn't create campaign." };
  }

  const { data: step, error: stepError } = await supabase
    .from("campaign_steps")
    .insert({
      campaign_id: campaign.id,
      step_order: 1,
      delay_hours: 0,
      subject,
      body,
    })
    .select("id")
    .single();

  if (stepError || !step) {
    return { ok: false, error: stepError?.message ?? "Couldn't create campaign step." };
  }

  // 2. Pick contacts matching the audience filter. Always exclude
  //    unsubscribed and bounced — required by anti-spam law.
  let contactQuery = supabase
    .from("contacts")
    .select("id, email, first_name, last_name, company, onboarding_token")
    .eq("organization_id", org.id)
    .eq("app_id", appId)
    .not("email", "is", null)
    .not("status", "in", "(unsubscribed,bounced)");

  if (audience === "new") {
    contactQuery = contactQuery.eq("status", "new");
  } else {
    contactQuery = contactQuery.in("status", ["new", "contacted", "replied", "qualified"]);
  }

  const { data: contacts, error: contactsError } = await contactQuery;
  if (contactsError) return { ok: false, error: contactsError.message };

  const targets = (contacts ?? []) as ContactRow[];
  if (targets.length === 0) {
    return {
      ok: true,
      campaignId: campaign.id,
      enrolled: 0,
      sent: 0,
      failed: 0,
      error: "Campaign created, but no contacts matched the audience filter.",
    };
  }

  // 3. Enroll contacts.
  const enrollments = targets.map((contact) => ({
    campaign_id: campaign.id,
    contact_id: contact.id,
    current_step: 1,
  }));
  const { error: enrollError } = await supabase.from("campaign_enrollments").insert(enrollments);
  if (enrollError) return { ok: false, error: enrollError.message };

  // 4. Send each email and record a message row.
  const baseUrl = getAppUrl();
  let sent = 0;
  let failed = 0;

  for (const contact of targets) {
    if (!contact.email) {
      failed += 1;
      continue;
    }

    // Mint a per-contact token (idempotent) so we can build an
    // unsubscribe URL even for contacts that haven't been onboarded.
    let token = contact.onboarding_token;
    if (!token) {
      const { data: minted } = await supabase.rpc("ensure_contact_onboarding_token", {
        contact: contact.id,
      });
      token = (minted as string | null) ?? null;
    }

    if (!token) {
      // Couldn't mint — skip rather than send a non-compliant email.
      await supabase.from("messages").insert({
        organization_id: org.id,
        contact_id: contact.id,
        campaign_id: campaign.id,
        campaign_step_id: step.id,
        direction: "outbound",
        channel: "email",
        status: "failed",
        subject,
        body: "skipped: could not mint unsubscribe token",
      });
      failed += 1;
      continue;
    }

    const unsubscribeUrl = `${baseUrl}/u/${token}`;
    const renderedSubject = renderTemplate(subject, contact);
    const renderedBody = renderTemplate(body, contact);
    const footer = buildFooter(orgFooter, unsubscribeUrl);
    const fullText = `${renderedBody}\n${footer.text}`;
    const fullHtml = `${textToHtmlParagraphs(renderedBody)}${footer.html}`;

    const result = await sendEmail({
      to: contact.email,
      subject: renderedSubject,
      html: fullHtml,
      text: fullText,
      replyTo: orgFooter.supportEmail ?? undefined,
      tags: { campaign_id: campaign.id, contact_id: contact.id },
    });

    await supabase.from("messages").insert({
      organization_id: org.id,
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

    if (result.ok) {
      sent += 1;
      await supabase.from("contacts").update({ status: "contacted" }).eq("id", contact.id);
    } else {
      failed += 1;
    }
  }

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard/contacts");
  revalidatePath("/dashboard");

  return {
    ok: true,
    campaignId: campaign.id,
    enrolled: enrollments.length,
    sent,
    failed,
  };
}
