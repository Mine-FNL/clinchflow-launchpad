"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { ACTIVE_ORG_COOKIE_NAME } from "@/lib/supabase/queries";

export interface SwitchResult {
  ok: boolean;
  error?: string;
}

export async function switchWorkspace(formData: FormData): Promise<SwitchResult> {
  const orgId = String(formData.get("org_id") ?? "").trim();
  if (!orgId) return { ok: false, error: "Missing workspace id." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };

  // Verify the user actually belongs to that org before pinning the cookie.
  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id")
    .eq("organization_id", orgId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) return { ok: false, error: "You're not a member of that workspace." };

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_ORG_COOKIE_NAME, orgId, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });

  revalidatePath("/dashboard", "layout");
  return { ok: true };
}
