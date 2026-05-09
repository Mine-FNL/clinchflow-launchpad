"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { sendEmail } from "@/lib/email/send";
import { getAppUrl } from "@/lib/env";

export interface SettingsActionResult {
  ok: boolean;
  error?: string;
}

export interface InviteCreateResult extends SettingsActionResult {
  inviteUrl?: string;
  emailSent?: boolean;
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

function mintInviteToken(): string {
  return randomBytes(24).toString("base64").replace(/[+/=]/g, "").slice(0, 32);
}

export async function createInvite(formData: FormData): Promise<InviteCreateResult> {
  const email =
    String(formData.get("email") ?? "")
      .trim()
      .toLowerCase() || null;
  const roleRaw = String(formData.get("role") ?? "member").trim();
  const role = roleRaw === "admin" || roleRaw === "owner" ? roleRaw : "member";

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };
  if (org.role !== "owner" && org.role !== "admin") {
    return { ok: false, error: "Only owners and admins can invite teammates." };
  }
  if (role === "owner" && org.role !== "owner") {
    return { ok: false, error: "Only owners can invite another owner." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not signed in." };

  const token = mintInviteToken();
  const { data: invite, error } = await supabase
    .from("organization_invites")
    .insert({
      organization_id: org.id,
      token,
      email,
      role,
      created_by: user.id,
    })
    .select("token")
    .single();

  if (error || !invite) {
    return { ok: false, error: error?.message ?? "Couldn't create invite." };
  }

  const inviteUrl = `${getAppUrl()}/invite/${invite.token}`;
  let emailSent = false;

  if (email && process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL) {
    const inviterEmail = user.email ?? "a teammate";
    const subjectLine = `You're invited to ${org.name} on Clinchflow`;
    const text = [
      `${inviterEmail} invited you to ${org.name} on Clinchflow.`,
      "",
      `Accept the invite: ${inviteUrl}`,
      "",
      "If you weren't expecting this, you can ignore the email.",
    ].join("\n");
    const html = `
      <p>${inviterEmail} invited you to <strong>${escapeHtml(org.name)}</strong> on Clinchflow.</p>
      <p><a href="${inviteUrl}" style="display:inline-block;background:#7c3aed;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Accept invite</a></p>
      <p style="color:#6b7280;font-size:12px">If the button doesn't work, paste this link: <br/>${escapeHtml(inviteUrl)}</p>
      <p style="color:#6b7280;font-size:12px">Didn't expect this? You can safely ignore the email.</p>
    `;

    const result = await sendEmail({
      to: email,
      subject: subjectLine,
      html,
      text,
    });
    emailSent = result.ok;
  }

  revalidatePath("/dashboard/settings");
  return { ok: true, inviteUrl, emailSent };
}

export async function revokeInvite(formData: FormData): Promise<SettingsActionResult> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing invite id." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };
  if (org.role !== "owner" && org.role !== "admin") {
    return { ok: false, error: "Only owners and admins can revoke invites." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("organization_invites")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("organization_id", org.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/settings");
  return { ok: true };
}

function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
