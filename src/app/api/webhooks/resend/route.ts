import { NextResponse, type NextRequest } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { isWithinClockSkew, verifySvixSignature } from "@/lib/email/webhook-verify";

export const runtime = "nodejs";

const KIND_BY_EVENT: Record<string, string> = {
  "email.sent": "sent",
  "email.delivered": "delivered",
  "email.opened": "opened",
  "email.clicked": "clicked",
  "email.bounced": "bounced",
  "email.complained": "complained",
  "email.delivery_delayed": "sent",
  "email.failed": "failed",
};

interface ResendEventPayload {
  type?: string;
  created_at?: string;
  data?: {
    email_id?: string;
    [key: string]: unknown;
  };
}

export async function POST(request: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "webhook_not_configured" }, { status: 500 });
  }

  const svixId = request.headers.get("svix-id");
  const svixTimestamp = request.headers.get("svix-timestamp");
  const svixSignature = request.headers.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "missing_signature_headers" }, { status: 400 });
  }

  // Reject events older than 5 minutes (Svix recommends this window).
  if (!isWithinClockSkew(svixTimestamp)) {
    return NextResponse.json({ error: "stale_timestamp" }, { status: 400 });
  }

  const rawBody = await request.text();
  const ok = verifySvixSignature(rawBody, secret, {
    id: svixId,
    timestamp: svixTimestamp,
    signature: svixSignature,
  });
  if (!ok) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  let payload: ResendEventPayload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const kind = payload.type ? KIND_BY_EVENT[payload.type] : undefined;
  const externalId = payload.data?.email_id;
  if (!kind || !externalId) {
    // Unknown event type or missing id — acknowledge so Resend stops retrying.
    return NextResponse.json({ ok: true, ignored: true });
  }

  const admin = createAdminClient();
  const { data: message } = await admin
    .from("messages")
    .select("id")
    .eq("external_id", externalId)
    .maybeSingle();

  const occurredAt = payload.created_at ?? new Date().toISOString();

  const { error } = await admin.from("email_events").insert({
    message_id: message?.id ?? null,
    external_id: externalId,
    kind,
    raw: payload,
    occurred_at: occurredAt,
  });

  if (error) {
    // Don't echo the Supabase error to the webhook caller — Svix retries on
    // any non-2xx, so leaking a Supabase message could trigger retry storms
    // on a permanent error. Log server-side; return a generic 500 so Svix
    // retries with exponential backoff.
    console.error("[/api/webhooks/resend] supabase error", error);
    return NextResponse.json({ error: "webhook processing failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
