"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { getCampaignTemplate } from "@/lib/campaign-templates";
import { renderPreview, type OrgFooterContext } from "@/lib/email/render";
import { sendEmail } from "@/lib/email/send";
import { normalizeBrandColor } from "@/lib/brand";
import { getAppUrl } from "@/lib/env";

export interface CampaignActionResult {
  ok: boolean;
  error?: string;
  campaignId?: string;
  stepId?: string;
  enrolled?: number;
}

export async function createCampaign(formData: FormData): Promise<CampaignActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const appId = String(formData.get("app_id") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name) return { ok: false, error: "Campaign name is required." };
  if (!appId) return { ok: false, error: "Pick an app for this campaign." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("campaigns")
    .insert({
      organization_id: org.id,
      app_id: appId,
      name,
      description: description || null,
      channel: "email",
      status: "draft",
      created_by: user?.id ?? null,
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: error?.message ?? "Couldn't create campaign." };

  revalidatePath("/dashboard/campaigns");
  return { ok: true, campaignId: data.id };
}

async function assertCampaignBelongsToOrg(
  campaignId: string,
  orgId: string,
): Promise<{ ok: boolean; campaign?: { id: string; status: string; app_id: string } }> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("campaigns")
    .select("id, status, app_id")
    .eq("id", campaignId)
    .eq("organization_id", orgId)
    .maybeSingle();
  if (!data) return { ok: false };
  return { ok: true, campaign: data };
}

export async function addCampaignStep(formData: FormData): Promise<CampaignActionResult> {
  const campaignId = String(formData.get("campaign_id") ?? "");
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const delayHoursRaw = String(formData.get("delay_hours") ?? "0").trim();
  const delayHours = Number.parseInt(delayHoursRaw, 10);

  if (!campaignId) return { ok: false, error: "Missing campaign id." };
  if (!subject) return { ok: false, error: "Subject is required." };
  if (!body) return { ok: false, error: "Body is required." };
  if (!Number.isFinite(delayHours) || delayHours < 0) {
    return { ok: false, error: "Delay must be a non-negative number of hours." };
  }

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const check = await assertCampaignBelongsToOrg(campaignId, org.id);
  if (!check.ok || !check.campaign) return { ok: false, error: "Campaign not found." };
  if (check.campaign.status !== "draft" && check.campaign.status !== "paused") {
    return { ok: false, error: "Pause the campaign before editing steps." };
  }

  const supabase = await createClient();
  const { data: lastStep } = await supabase
    .from("campaign_steps")
    .select("step_order")
    .eq("campaign_id", campaignId)
    .order("step_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const nextOrder = (lastStep?.step_order ?? 0) + 1;

  const { data, error } = await supabase
    .from("campaign_steps")
    .insert({
      campaign_id: campaignId,
      step_order: nextOrder,
      delay_hours: delayHours,
      subject,
      body,
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: error?.message ?? "Couldn't add step." };

  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  return { ok: true, stepId: data.id };
}

export async function moveCampaignStep(formData: FormData): Promise<CampaignActionResult> {
  const stepId = String(formData.get("id") ?? "");
  const campaignId = String(formData.get("campaign_id") ?? "");
  const direction = String(formData.get("direction") ?? "up");
  if (!stepId || !campaignId) return { ok: false, error: "Missing step or campaign id." };
  if (direction !== "up" && direction !== "down") {
    return { ok: false, error: "Direction must be 'up' or 'down'." };
  }

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const check = await assertCampaignBelongsToOrg(campaignId, org.id);
  if (!check.ok || !check.campaign) return { ok: false, error: "Campaign not found." };
  if (check.campaign.status !== "draft" && check.campaign.status !== "paused") {
    return { ok: false, error: "Pause the campaign before reordering steps." };
  }

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("campaign_steps")
    .select("id, step_order")
    .eq("id", stepId)
    .eq("campaign_id", campaignId)
    .maybeSingle();
  if (!current) return { ok: false, error: "Step not found." };

  const order = (current as { step_order: number }).step_order;
  const ascending = direction === "down";
  const base = supabase
    .from("campaign_steps")
    .select("id, step_order")
    .eq("campaign_id", campaignId);
  const { data: neighbour } = ascending
    ? await base
        .gt("step_order", order)
        .order("step_order", { ascending: true })
        .limit(1)
        .maybeSingle()
    : await base
        .lt("step_order", order)
        .order("step_order", { ascending: false })
        .limit(1)
        .maybeSingle();

  if (!neighbour) {
    return { ok: false, error: direction === "up" ? "Already first." : "Already last." };
  }

  const { error } = await supabase.rpc("swap_campaign_steps", {
    p_step_a: stepId,
    p_step_b: (neighbour as { id: string }).id,
  });
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  return { ok: true };
}

export async function deleteCampaignStep(formData: FormData): Promise<CampaignActionResult> {
  const stepId = String(formData.get("id") ?? "");
  const campaignId = String(formData.get("campaign_id") ?? "");
  if (!stepId || !campaignId) return { ok: false, error: "Missing step or campaign id." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const check = await assertCampaignBelongsToOrg(campaignId, org.id);
  if (!check.ok || !check.campaign) return { ok: false, error: "Campaign not found." };
  if (check.campaign.status !== "draft" && check.campaign.status !== "paused") {
    return { ok: false, error: "Pause the campaign before editing steps." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("campaign_steps")
    .delete()
    .eq("id", stepId)
    .eq("campaign_id", campaignId);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  return { ok: true };
}

export async function applyCampaignTemplate(formData: FormData): Promise<CampaignActionResult> {
  const campaignId = String(formData.get("campaign_id") ?? "");
  const templateId = String(formData.get("template_id") ?? "");
  if (!campaignId) return { ok: false, error: "Missing campaign id." };

  const template = getCampaignTemplate(templateId);
  if (!template) return { ok: false, error: "Unknown template." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const check = await assertCampaignBelongsToOrg(campaignId, org.id);
  if (!check.ok || !check.campaign) return { ok: false, error: "Campaign not found." };
  if (check.campaign.status !== "draft" && check.campaign.status !== "paused") {
    return { ok: false, error: "Pause the campaign before applying a template." };
  }

  const supabase = await createClient();

  // Refuse to apply to a campaign that already has steps; templates are a
  // starting point, not an "append" tool. Returning an error rather than
  // silently merging keeps the UX predictable.
  const { count: existing } = await supabase
    .from("campaign_steps")
    .select("id", { count: "exact", head: true })
    .eq("campaign_id", campaignId);
  if ((existing ?? 0) > 0) {
    return { ok: false, error: "This campaign already has steps. Delete them first." };
  }

  const rows = template.steps.map((step, index) => ({
    campaign_id: campaignId,
    step_order: index + 1,
    delay_hours: step.delayHours,
    subject: step.subject,
    body: step.body,
  }));

  const { error } = await supabase.from("campaign_steps").insert(rows);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  return { ok: true };
}

export async function launchCampaign(formData: FormData): Promise<CampaignActionResult> {
  const campaignId = String(formData.get("campaign_id") ?? "");
  const audience = String(formData.get("audience") ?? "new"); // "new" | "all"
  // Optional comma- / whitespace-separated tag list; matches contacts that
  // have at least one of these tags (Postgres array overlap operator).
  const tagsRaw = String(formData.get("tags_any") ?? "");
  const requireTags = Array.from(
    new Set(
      tagsRaw
        .split(/[,\s]+/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  ).slice(0, 20);
  if (!campaignId) return { ok: false, error: "Missing campaign id." };

  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    return {
      ok: false,
      error: "Email provider not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL.",
    };
  }

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const check = await assertCampaignBelongsToOrg(campaignId, org.id);
  if (!check.ok || !check.campaign) return { ok: false, error: "Campaign not found." };
  if (check.campaign.status !== "draft" && check.campaign.status !== "paused") {
    return { ok: false, error: "Campaign is already active or archived." };
  }

  const supabase = await createClient();

  // Compliance gate: mailing address must be set.
  const { data: orgRow } = await supabase
    .from("organizations")
    .select("mailing_address")
    .eq("id", org.id)
    .maybeSingle();
  if (!orgRow?.mailing_address) {
    return {
      ok: false,
      error:
        "Add a workspace mailing address in Settings before launching. Required by anti-spam law.",
    };
  }

  // Need at least one step to launch.
  const { data: steps } = await supabase
    .from("campaign_steps")
    .select("step_order, delay_hours")
    .eq("campaign_id", campaignId)
    .order("step_order", { ascending: true });
  if (!steps || steps.length === 0) {
    return { ok: false, error: "Add at least one step before launching." };
  }

  const firstDelayHours = (steps[0] as { delay_hours: number }).delay_hours;

  // Eligible contacts: scoped to the campaign's app, excluding unsubscribed/bounced.
  let contactQuery = supabase
    .from("contacts")
    .select("id")
    .eq("organization_id", org.id)
    .eq("app_id", check.campaign.app_id)
    .not("email", "is", null)
    .not("status", "in", "(unsubscribed,bounced)");
  if (audience === "new") {
    contactQuery = contactQuery.eq("status", "new");
  } else {
    contactQuery = contactQuery.in("status", ["new", "contacted", "replied", "qualified"]);
  }
  if (requireTags.length > 0) {
    // PostgREST `overlaps` translates to the && array operator, so a contact
    // matches if it has at least one of the supplied tags.
    contactQuery = contactQuery.overlaps("tags", requireTags);
  }
  const { data: contacts, error: contactsError } = await contactQuery;
  if (contactsError) return { ok: false, error: contactsError.message };
  if (!contacts || contacts.length === 0) {
    return { ok: false, error: "No contacts matched the audience filter for this app." };
  }

  // Schedule the first step. The sequencer cron will pick these up.
  const nextSendAt = new Date(Date.now() + firstDelayHours * 60 * 60 * 1000).toISOString();
  const enrollments = contacts.map((c) => ({
    campaign_id: campaignId,
    contact_id: (c as { id: string }).id,
    current_step: 0,
    next_send_at: nextSendAt,
  }));

  const { error: enrollError, count } = await supabase
    .from("campaign_enrollments")
    .upsert(enrollments, { onConflict: "campaign_id,contact_id", count: "exact" });
  if (enrollError) return { ok: false, error: enrollError.message };

  const { error: statusError } = await supabase
    .from("campaigns")
    .update({ status: "active" })
    .eq("id", campaignId);
  if (statusError) return { ok: false, error: statusError.message };

  revalidatePath("/dashboard/campaigns");
  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  revalidatePath("/dashboard");
  return { ok: true, enrolled: count ?? enrollments.length };
}

async function setStatus(
  campaignId: string,
  newStatus: "paused" | "active" | "archived",
): Promise<CampaignActionResult> {
  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("campaigns")
    .update({ status: newStatus })
    .eq("id", campaignId)
    .eq("organization_id", org.id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/campaigns");
  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  return { ok: true };
}

export async function pauseCampaign(formData: FormData): Promise<CampaignActionResult> {
  const id = String(formData.get("campaign_id") ?? "");
  if (!id) return { ok: false, error: "Missing campaign id." };
  return setStatus(id, "paused");
}

export async function resumeCampaign(formData: FormData): Promise<CampaignActionResult> {
  const id = String(formData.get("campaign_id") ?? "");
  if (!id) return { ok: false, error: "Missing campaign id." };
  return setStatus(id, "active");
}

export async function archiveCampaign(formData: FormData): Promise<CampaignActionResult> {
  const id = String(formData.get("campaign_id") ?? "");
  if (!id) return { ok: false, error: "Missing campaign id." };
  return setStatus(id, "archived");
}

export interface TestSendResult extends CampaignActionResult {
  recipient?: string;
}

export async function sendTestCampaign(formData: FormData): Promise<TestSendResult> {
  const campaignId = String(formData.get("campaign_id") ?? "");
  const stepIdRaw = String(formData.get("step_id") ?? "").trim();
  const recipient = String(formData.get("to") ?? "")
    .trim()
    .toLowerCase();
  if (!campaignId) return { ok: false, error: "Missing campaign id." };
  if (!recipient || !/^\S+@\S+\.\S+$/.test(recipient)) {
    return { ok: false, error: "Enter a valid recipient email." };
  }
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    return {
      ok: false,
      error: "Email provider not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL.",
    };
  }

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id, organization_id")
    .eq("id", campaignId)
    .eq("organization_id", org.id)
    .maybeSingle();
  if (!campaign) return { ok: false, error: "Campaign not found." };

  const stepQuery = supabase
    .from("campaign_steps")
    .select("id, step_order, subject, body")
    .eq("campaign_id", campaignId);

  const { data: step } = stepIdRaw
    ? await stepQuery.eq("id", stepIdRaw).maybeSingle()
    : await stepQuery.order("step_order", { ascending: true }).limit(1).maybeSingle();
  if (!step) return { ok: false, error: "Add at least one step before sending a test." };

  const { data: orgRow } = await supabase
    .from("organizations")
    .select("name, mailing_address, support_email, brand_color")
    .eq("id", org.id)
    .maybeSingle();

  const footerCtx: OrgFooterContext = {
    name: orgRow?.name ?? org.name,
    mailingAddress: orgRow?.mailing_address ?? "",
    supportEmail: orgRow?.support_email ?? null,
  };
  if (!footerCtx.mailingAddress) {
    return {
      ok: false,
      error:
        "Add a workspace mailing address in Settings before testing. Required by anti-spam law and added to every email footer.",
    };
  }

  const accent = normalizeBrandColor(orgRow?.brand_color ?? null);
  // Don't mint a real per-contact unsubscribe token for tests — point the
  // unsubscribe at /u/preview-token so it's clearly not bound to anyone.
  const previewUnsubscribeUrl = `${getAppUrl()}/u/preview-token`;
  const preview = renderPreview({
    subject: (step as { subject: string | null }).subject,
    body: (step as { body: string }).body,
    org: footerCtx,
    accent,
    unsubscribeUrl: previewUnsubscribeUrl,
  });

  const result = await sendEmail({
    to: recipient,
    subject: `[Test] ${preview.subject}`,
    html: preview.html,
    text: preview.text,
    replyTo: orgRow?.support_email ?? undefined,
    tags: { campaign_id: campaignId, kind: "test" },
  });

  if (!result.ok) {
    return { ok: false, error: result.error ?? "Resend rejected the test send." };
  }
  return { ok: true, recipient };
}

export async function duplicateCampaign(formData: FormData): Promise<CampaignActionResult> {
  const sourceId = String(formData.get("campaign_id") ?? "");
  if (!sourceId) return { ok: false, error: "Missing campaign id." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { data: source } = await supabase
    .from("campaigns")
    .select("name, description, channel, app_id")
    .eq("id", sourceId)
    .eq("organization_id", org.id)
    .maybeSingle();
  if (!source) return { ok: false, error: "Campaign not found." };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: created, error: insertError } = await supabase
    .from("campaigns")
    .insert({
      organization_id: org.id,
      app_id: (source as { app_id: string }).app_id,
      name: `${(source as { name: string }).name} (copy)`,
      description: (source as { description: string | null }).description,
      channel: (source as { channel: string }).channel,
      status: "draft",
      created_by: user?.id ?? null,
    })
    .select("id")
    .single();
  if (insertError || !created) {
    return { ok: false, error: insertError?.message ?? "Couldn't create the copy." };
  }

  const { data: steps } = await supabase
    .from("campaign_steps")
    .select("step_order, delay_hours, subject, body")
    .eq("campaign_id", sourceId)
    .order("step_order", { ascending: true });

  const stepRows = (steps ?? []) as Array<{
    step_order: number;
    delay_hours: number;
    subject: string | null;
    body: string;
  }>;
  if (stepRows.length > 0) {
    const inserts = stepRows.map((step) => ({
      campaign_id: created.id,
      step_order: step.step_order,
      delay_hours: step.delay_hours,
      subject: step.subject,
      body: step.body,
    }));
    const { error: stepError } = await supabase.from("campaign_steps").insert(inserts);
    if (stepError) {
      // The campaign exists but its steps didn't copy; surface the error so
      // the user can decide whether to manually add or delete the empty
      // duplicate.
      return {
        ok: false,
        error: `Created copy but step clone failed: ${stepError.message}`,
        campaignId: created.id,
      };
    }
  }

  revalidatePath("/dashboard/campaigns");
  revalidatePath(`/dashboard/campaigns/${created.id}`);
  return { ok: true, campaignId: created.id };
}
