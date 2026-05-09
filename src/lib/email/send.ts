// Outbound email via Resend. Wire delivery feedback through the
// /api/webhooks/resend handler for full status tracking.

import { getResendConfig } from "@/lib/env";

export interface OutboundEmail {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  tags?: Record<string, string>;
}

export interface SendResult {
  ok: boolean;
  externalId?: string;
  error?: string;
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
  const { apiKey, from } = resend;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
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
