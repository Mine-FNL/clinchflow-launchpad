"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { getCampaignTemplate } from "@/lib/campaign-templates";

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
