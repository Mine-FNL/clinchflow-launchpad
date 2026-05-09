"use server";

import { revalidatePath } from "next/cache";

import { createAdminClient } from "@/lib/supabase/admin";

export interface PublicStepActionResult {
  ok: boolean;
  error?: string;
}

type ProgressState = "pending" | "in_progress" | "completed" | "skipped";

// Token-only auth: anyone with the URL can mark a step. This matches typical
// onboarding UX (no login required) and the contact-specific token is the
// shared secret.
export async function markStep(formData: FormData): Promise<PublicStepActionResult> {
  const token = String(formData.get("token") ?? "");
  const stepId = String(formData.get("step_id") ?? "");
  const state = String(formData.get("state") ?? "completed") as ProgressState;

  if (!token || !stepId) return { ok: false, error: "Missing token or step." };
  if (!["completed", "skipped", "in_progress", "pending"].includes(state)) {
    return { ok: false, error: "Invalid state." };
  }

  const admin = createAdminClient();

  const { data: contact } = await admin
    .from("contacts")
    .select("id, organization_id")
    .eq("onboarding_token", token)
    .maybeSingle();
  if (!contact) return { ok: false, error: "Link not found." };

  const { data: step } = await admin
    .from("onboarding_steps")
    .select("flow_id, onboarding_flows!inner(organization_id)")
    .eq("id", stepId)
    .maybeSingle();
  if (!step) return { ok: false, error: "Step not found." };

  const stepOrgId = Array.isArray(step.onboarding_flows)
    ? step.onboarding_flows[0]?.organization_id
    : (step.onboarding_flows as { organization_id?: string } | null)?.organization_id;
  if (stepOrgId !== contact.organization_id) {
    return { ok: false, error: "Step belongs to a different workspace." };
  }

  const { error } = await admin.from("onboarding_progress").upsert(
    {
      contact_id: contact.id,
      flow_id: step.flow_id,
      step_id: stepId,
      state,
      completed_at: state === "completed" ? new Date().toISOString() : null,
    },
    { onConflict: "contact_id,step_id" },
  );

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/o/${token}`);
  return { ok: true };
}
