"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { sendEmail } from "@/lib/email/send";
import { buildCompliantFooter, wrapEmailHtml, type OrgFooterContext } from "@/lib/email/render";
import { getAppUrl } from "@/lib/env";
import { isValidHexColor, normalizeBrandColor } from "@/lib/brand";

export interface SettingsActionResult {
  ok: boolean;
  error?: string;
}

export interface InviteCreateResult extends SettingsActionResult {
  inviteUrl?: string;
  emailSent?: boolean;
}

function parseHour(raw: string | null): number | null | "invalid" {
  if (raw == null || raw === "") return null;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 0 || n > 23) return "invalid";
  return n;
}

const VALID_TZ_RE = /^[A-Za-z][A-Za-z0-9_+\-\/]{1,59}$/;

export async function updateOrgSettings(formData: FormData): Promise<SettingsActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const mailingAddress = String(formData.get("mailing_address") ?? "").trim();
  const supportEmail = String(formData.get("support_email") ?? "").trim();
  const brandColorRaw = String(formData.get("brand_color") ?? "").trim();
  const startHourRaw = String(formData.get("send_window_start_hour") ?? "").trim();
  const endHourRaw = String(formData.get("send_window_end_hour") ?? "").trim();
  const tzRaw = String(formData.get("send_window_timezone") ?? "").trim();
  const daysSelected = formData.getAll("send_window_days").map((v) => String(v));

  if (!name) return { ok: false, error: "Workspace name is required." };
  if (!mailingAddress) {
    return {
      ok: false,
      error:
        "A mailing address is required by anti-spam law (CAN-SPAM, GDPR) and is added to every outbound email.",
    };
  }
  if (brandColorRaw && !isValidHexColor(brandColorRaw)) {
    return { ok: false, error: "Brand color must be a hex code like #7c3aed." };
  }

  const startHour = parseHour(startHourRaw);
  const endHour = parseHour(endHourRaw);
  if (startHour === "invalid" || endHour === "invalid") {
    return { ok: false, error: "Send window hours must be between 0 and 23." };
  }
  if ((startHour == null) !== (endHour == null)) {
    return { ok: false, error: "Set both start and end hour, or leave both blank." };
  }
  if (tzRaw && !VALID_TZ_RE.test(tzRaw)) {
    return { ok: false, error: "Timezone must look like 'Asia/Qatar' or 'UTC'." };
  }
  if ((startHour != null || endHour != null) && !tzRaw) {
    return { ok: false, error: "Pick a timezone for the send window." };
  }

  const VALID_DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const daysCsv =
    daysSelected.length === 0
      ? null
      : daysSelected
          .map((d) => d.toLowerCase())
          .filter((d) => VALID_DAYS.includes(d))
          .join(",") || null;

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
      brand_color: brandColorRaw ? brandColorRaw.toLowerCase() : null,
      send_window_start_hour: startHour,
      send_window_end_hour: endHour,
      send_window_timezone: tzRaw || null,
      send_window_days: daysCsv,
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
    // Pull the org's compliance fields so the invite email matches the
    // outbound campaign style (branded shell + address footer). Mailing
    // address may be null on a brand-new workspace; we still ship the email,
    // we just send it without an address line in the footer.
    const { data: orgRow } = await supabase
      .from("organizations")
      .select("name, mailing_address, support_email, brand_color")
      .eq("id", org.id)
      .maybeSingle();

    const inviterEmail = user.email ?? "a teammate";
    const subjectLine = `You're invited to ${org.name} on Clinchflow`;

    const bodyText = [
      `${inviterEmail} invited you to ${org.name} on Clinchflow.`,
      "",
      `Accept the invite: ${inviteUrl}`,
      "",
      "If you weren't expecting this, you can ignore the email.",
    ].join("\n");

    const footerCtx: OrgFooterContext = {
      name: orgRow?.name ?? org.name,
      mailingAddress: orgRow?.mailing_address ?? "",
      supportEmail: orgRow?.support_email ?? null,
    };
    const footer = footerCtx.mailingAddress
      ? buildCompliantFooter(footerCtx, null)
      : { text: "", html: "" };

    const accent = normalizeBrandColor(orgRow?.brand_color ?? null);
    const bodyHtml = `
      <p>${escapeHtml(inviterEmail)} invited you to <strong>${escapeHtml(org.name)}</strong> on Clinchflow.</p>
      <p style="margin:20px 0">
        <a href="${escapeHtml(inviteUrl)}" style="display:inline-block;background:${escapeHtml(accent)};color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Accept invite</a>
      </p>
      <p style="color:#6b7280;font-size:12px">
        If the button doesn't work, paste this link into your browser:<br/>
        <a href="${escapeHtml(inviteUrl)}" style="color:#6b7280">${escapeHtml(inviteUrl)}</a>
      </p>
      <p style="color:#6b7280;font-size:12px">Didn't expect this? You can safely ignore the email.</p>
    `;

    const html = wrapEmailHtml({
      bodyHtml,
      footerHtml: footer.html,
      brandLine: org.name,
      accent,
    });
    const text = `${bodyText}\n${footer.text}`;

    const result = await sendEmail({
      to: email,
      subject: subjectLine,
      html,
      text,
      replyTo: orgRow?.support_email ?? user.email ?? undefined,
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
