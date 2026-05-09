"use server";

import { cookies } from "next/headers";

import { createClient } from "@/lib/supabase/server";
import { ACTIVE_ORG_COOKIE_NAME } from "@/lib/supabase/queries";

export interface AcceptInviteResult {
  ok: boolean;
  error?: string;
  organizationId?: string;
}

const ERROR_MESSAGES: Record<string, string> = {
  not_authenticated: "Sign in or create an account to accept the invite.",
  invite_not_found: "This invite link is invalid.",
  invite_revoked: "This invite has been revoked.",
  invite_already_used: "This invite has already been accepted.",
  invite_expired: "This invite has expired. Ask for a fresh one.",
  email_mismatch: "This invite is for a different email address.",
};

export async function acceptInvite(formData: FormData): Promise<AcceptInviteResult> {
  const token = String(formData.get("token") ?? "");
  if (!token) return { ok: false, error: "Missing invite token." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_invite", { p_token: token });

  if (error) {
    const known = ERROR_MESSAGES[error.message];
    return { ok: false, error: known ?? error.message };
  }

  const organizationId = typeof data === "string" ? data : null;
  if (organizationId) {
    const cookieStore = await cookies();
    cookieStore.set(ACTIVE_ORG_COOKIE_NAME, organizationId, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return { ok: true, organizationId: organizationId ?? undefined };
}
