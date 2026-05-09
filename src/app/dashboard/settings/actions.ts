"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

export interface SettingsActionResult {
  ok: boolean;
  error?: string;
}

export async function updateOrgSettings(formData: FormData): Promise<SettingsActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const mailingAddress = String(formData.get("mailing_address") ?? "").trim();
  const supportEmail = String(formData.get("support_email") ?? "").trim();

  if (!name) return { ok: false, error: "Workspace name is required." };
  if (!mailingAddress) {
    return {
      ok: false,
      error:
        "A mailing address is required by anti-spam law (CAN-SPAM, GDPR) and is added to every outbound email.",
    };
  }

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };
  if (org.role !== "owner" && org.role !== "admin") {
    return { ok: false, error: "Only owners and admins can change workspace settings." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("organizations")
    .update({
      name,
      mailing_address: mailingAddress,
      support_email: supportEmail || null,
    })
    .eq("id", org.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  return { ok: true };
}
