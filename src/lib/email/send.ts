// Stub for outbound email. Wire to Resend / Postmark / SES when ready.
// Today this only logs — campaign sender will call this once a provider is configured.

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
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    console.warn("[email] RESEND_API_KEY / RESEND_FROM_EMAIL not configured. Skipping send.", {
      to: email.to,
      subject: email.subject,
    });
    return { ok: false, error: "email_provider_not_configured" };
  }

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
