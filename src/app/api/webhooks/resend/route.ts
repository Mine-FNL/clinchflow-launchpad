import { NextResponse, type NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

// Resend uses Svix for webhook delivery. Verify the signature header against
// the configured RESEND_WEBHOOK_SECRET (format: `whsec_<base64key>`).
// https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests
function verifySignature(
  rawBody: string,
  secret: string,
  headers: { id: string; timestamp: string; signature: string },
): boolean {
  if (!secret.startsWith("whsec_")) return false;
  const key = Buffer.from(secret.slice("whsec_".length), "base64");
  const signedPayload = `${headers.id}.${headers.timestamp}.${rawBody}`;
  const expected = createHmac("sha256", key).update(signedPayload).digest("base64");

  // Header may contain multiple space-separated signatures like "v1,base64sig v1,base64sig2".
  return headers.signature
    .split(" ")
    .map((part) => part.split(",")[1])
    .filter(Boolean)
    .some((candidate) => {
      const a = Buffer.from(candidate);
      const b = Buffer.from(expected);
      return a.length === b.length && timingSafeEqual(a, b);
    });
}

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
  const ageSeconds = Math.abs(Date.now() / 1000 - Number(svixTimestamp));
  if (!Number.isFinite(ageSeconds) || ageSeconds > 5 * 60) {
    return NextResponse.json({ error: "stale_timestamp" }, { status: 400 });
  }

  const rawBody = await request.text();
  const ok = verifySignature(rawBody, secret, {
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
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
