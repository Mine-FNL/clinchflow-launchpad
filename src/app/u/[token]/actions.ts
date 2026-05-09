"use server";

import { revalidatePath } from "next/cache";

import { createAdminClient } from "@/lib/supabase/admin";

export interface UnsubscribeResult {
  ok: boolean;
  error?: string;
}

export async function unsubscribe(formData: FormData): Promise<UnsubscribeResult> {
  const token = String(formData.get("token") ?? "");
  if (!token) return { ok: false, error: "Missing token." };

  const admin = createAdminClient();
  const { data: contact } = await admin
    .from("contacts")
    .select("id")
    .eq("onboarding_token", token)
    .maybeSingle();
  if (!contact) return { ok: false, error: "Link not found." };

  const { error } = await admin
    .from("contacts")
    .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() })
    .eq("id", contact.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/u/${token}`);
  return { ok: true };
}
