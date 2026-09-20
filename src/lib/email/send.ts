// Outbound email via Resend. Wire delivery feedback through the
// /api/webhooks/resend handler for full status tracking.

import { getResendConfig } from "@/lib/env";

export interface OutboundEmail {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  /**
   * Optional sender display name. Combined with the configured
   * `RESEND_FROM_EMAIL` to render `From: Name <email@domain>`. If omitted,
   * falls back to the global `RESEND_FROM_NAME` env, then to a bare address.
   */
  fromName?: string;
  tags?: Record<string, string>;
}

export interface SendResult {
  ok: boolean;
  externalId?: string;
  error?: string;
}

function formatFromHeader(email: string, name: string | null): string {
  if (!name) return email;
  // Quote the name if it contains commas / special chars per RFC 5322.
  // Inside the quoted string, backslashes must be escaped as `\\` and
  // double-quotes as `\"` — the original code only escaped `"`, so a
  // backslash in the sender name would have left the quoted string invalid.
  const needsQuoting = /[,";<>()@\\]/.test(name);
  if (!needsQuoting) return `${name} <${email}>`;
  const escaped = name.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
  return `"${escaped}" <${email}>`;
}

export async function sendEmail(email: OutboundEmail): Promise<SendResult> {
  const resend = getResendConfig();
  if (!resend) {
    console.warn("[email] RESEND_API_KEY / RESEND_FROM_EMAIL not configured. Skipping send.", {
      to: email.to,
      subject: email.subject,
    });
    return { ok: false, error: "email_provider_not_configured" };
  }
  const { apiKey, from, fromName } = resend;
  const fromHeader = formatFromHeader(from, email.fromName ?? fromName);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromHeader,
        to: email.to,
        subject: email.subject,
        html: email.html,
        text: email.text,
        reply_to: email.replyTo,
        tags: email.tags
          ? Object.entries(email.tags).map(([name, value]) => ({ name, value }))
          : undefined,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      return { ok: false, error: `resend_${response.status}: ${body}` };
    }

    const data = (await response.json()) as { id?: string };
    return { ok: true, externalId: data.id };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "unknown_error" };
  }
}

export { formatFromHeader as __testFormatFromHeader };
