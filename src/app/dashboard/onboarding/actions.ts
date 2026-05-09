"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

export interface OnboardingActionResult {
  ok: boolean;
  error?: string;
  flowId?: string;
  stepId?: string;
}

const STEP_KINDS = ["welcome_email", "checklist_item", "task", "call_to_action", "survey"] as const;
type StepKind = (typeof STEP_KINDS)[number];

function asStepKind(value: string): StepKind {
  return (STEP_KINDS as readonly string[]).includes(value) ? (value as StepKind) : "checklist_item";
}

export async function createFlow(formData: FormData): Promise<OnboardingActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const appId = String(formData.get("app_id") ?? "").trim();

  if (!name) return { ok: false, error: "Flow name is required." };
  if (!appId) return { ok: false, error: "Pick an app for this flow." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("onboarding_flows")
    .insert({
      organization_id: org.id,
      app_id: appId,
      name,
      description: description || null,
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: error?.message ?? "Couldn't create flow." };

  revalidatePath("/dashboard/onboarding");
  revalidatePath("/dashboard");
  return { ok: true, flowId: data.id };
}

export async function deleteFlow(formData: FormData): Promise<OnboardingActionResult> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing flow id." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("onboarding_flows")
    .delete()
    .eq("id", id)
    .eq("organization_id", org.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/onboarding");
  return { ok: true };
}

export async function setFlowPublished(formData: FormData): Promise<OnboardingActionResult> {
  const id = String(formData.get("id") ?? "");
  const published = formData.get("published") === "true";
  if (!id) return { ok: false, error: "Missing flow id." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("onboarding_flows")
    .update({ is_published: published })
    .eq("id", id)
    .eq("organization_id", org.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/onboarding");
  revalidatePath(`/dashboard/onboarding/${id}`);
  return { ok: true };
}

async function assertFlowBelongsToOrg(flowId: string, orgId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("onboarding_flows")
    .select("id")
    .eq("id", flowId)
    .eq("organization_id", orgId)
    .maybeSingle();
  return Boolean(data);
}

export async function addStep(formData: FormData): Promise<OnboardingActionResult> {
  const flowId = String(formData.get("flow_id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const kind = asStepKind(String(formData.get("kind") ?? ""));
  const ctaLabel = String(formData.get("cta_label") ?? "").trim();
  const ctaUrl = String(formData.get("cta_url") ?? "").trim();

  if (!flowId) return { ok: false, error: "Missing flow." };
  if (!title) return { ok: false, error: "Step title is required." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };
  if (!(await assertFlowBelongsToOrg(flowId, org.id))) {
    return { ok: false, error: "Flow not found." };
  }

  const supabase = await createClient();
  const { data: lastStep } = await supabase
    .from("onboarding_steps")
    .select("step_order")
    .eq("flow_id", flowId)
    .order("step_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextOrder = (lastStep?.step_order ?? 0) + 1;

  const { data, error } = await supabase
    .from("onboarding_steps")
    .insert({
      flow_id: flowId,
      step_order: nextOrder,
      kind,
      title,
      body: body || null,
      cta_label: ctaLabel || null,
      cta_url: ctaUrl || null,
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: error?.message ?? "Couldn't add step." };

  revalidatePath(`/dashboard/onboarding/${flowId}`);
  return { ok: true, stepId: data.id };
}

export async function deleteStep(formData: FormData): Promise<OnboardingActionResult> {
  const stepId = String(formData.get("id") ?? "");
  const flowId = String(formData.get("flow_id") ?? "");
  if (!stepId || !flowId) return { ok: false, error: "Missing step or flow id." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };
  if (!(await assertFlowBelongsToOrg(flowId, org.id))) {
    return { ok: false, error: "Flow not found." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("onboarding_steps")
    .delete()
    .eq("id", stepId)
    .eq("flow_id", flowId);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/onboarding/${flowId}`);
  return { ok: true };
}

export async function moveStep(formData: FormData): Promise<OnboardingActionResult> {
  const stepId = String(formData.get("id") ?? "");
  const flowId = String(formData.get("flow_id") ?? "");
  const direction = String(formData.get("direction") ?? "up");
  if (!stepId || !flowId) return { ok: false, error: "Missing step or flow id." };
  if (direction !== "up" && direction !== "down") {
    return { ok: false, error: "Direction must be 'up' or 'down'." };
  }

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };
  if (!(await assertFlowBelongsToOrg(flowId, org.id))) {
    return { ok: false, error: "Flow not found." };
  }

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("onboarding_steps")
    .select("id, step_order")
    .eq("id", stepId)
    .eq("flow_id", flowId)
    .maybeSingle();
  if (!current) return { ok: false, error: "Step not found." };

  const order = (current as { step_order: number }).step_order;
  const ascending = direction === "down";
  const base = supabase.from("onboarding_steps").select("id, step_order").eq("flow_id", flowId);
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

  const { error } = await supabase.rpc("swap_onboarding_steps", {
    p_step_a: stepId,
    p_step_b: (neighbour as { id: string }).id,
  });
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/onboarding/${flowId}`);
  return { ok: true };
}

// Mints (or reuses) the contact's onboarding_token so the dashboard can show
// a shareable /o/[token] URL. The DB function also enforces org membership;
// we double-check here so a missing match returns a clean error instead of a
// raw Postgres "forbidden" exception.
export async function getContactOnboardingUrl(
  contactId: string,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { data: contact } = await supabase
    .from("contacts")
    .select("id")
    .eq("id", contactId)
    .eq("organization_id", org.id)
    .maybeSingle();
  if (!contact) return { ok: false, error: "Contact not found in this workspace." };

  const { data, error } = await supabase.rpc("ensure_contact_onboarding_token", {
    contact: contactId,
  });

  if (error || !data) return { ok: false, error: error?.message ?? "Couldn't mint token." };

  const base = process.env.NEXT_PUBLIC_APP_URL ?? "";
  return { ok: true, url: `${base}/o/${data}` };
}
