import { NextResponse, type NextRequest } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { extractEmailAddress, extractFirstAddress } from "@/lib/email/inbound";
import { isWithinClockSkew, verifySvixSignature } from "@/lib/email/webhook-verify";

export const runtime = "nodejs";

// Resend Inbound forwards parsed emails to this endpoint. We:
//   1. Verify the Svix signature (separate secret from the outbound webhook).
//   2. Find the contact by sender email — across orgs we pick the workspace
//      that most recently sent an outbound message to that contact, since the
//      same address can legitimately exist in multiple workspaces.
//   3. Insert an email_events row of kind 'replied' against that outbound
//      message id. The apply_email_event trigger then flips messages.status
//      to 'replied', flags the contact, and pauses every active enrollment
//      for the contact so we don't keep emailing someone who replied.
//   4. Persist the reply itself as a direction='inbound' message row so the
//      campaign detail page can show it.

interface InboundPayload {
  type?: string;
  created_at?: string;
  data?: {
    from?: string | { email?: string; name?: string };
    to?: string | string[] | { email?: string }[];
    subject?: string;
    text?: string;
    html?: string;
    in_reply_to?: string;
    message_id?: string;
    [key: string]: unknown;
  };
}

function readFrom(data: InboundPayload["data"]): string | null {
  if (!data) return null;
  if (typeof data.from === "string") return extractEmailAddress(data.from);
  if (data.from && typeof data.from === "object" && "email" in data.from) {
    return extractEmailAddress(data.from.email ?? null);
  }
  return null;
}

function readTo(data: InboundPayload["data"]): string | null {
  if (!data) return null;
  const raw = data.to;
  if (Array.isArray(raw)) {
    const strings = raw
      .map((item) => (typeof item === "string" ? item : (item?.email ?? null)))
      .filter((value): value is string => typeof value === "string");
    return extractFirstAddress(strings);
  }
  if (typeof raw === "string") return extractEmailAddress(raw);
  return null;
}

export async function POST(request: NextRequest) {
  const secret = process.env.RESEND_INBOUND_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "inbound_webhook_not_configured" }, { status: 500 });
  }

  const svixId = request.headers.get("svix-id");
  const svixTimestamp = request.headers.get("svix-timestamp");
  const svixSignature = request.headers.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "missing_signature_headers" }, { status: 400 });
  }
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

  let payload: InboundPayload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const fromEmail = readFrom(payload.data);
  const toEmail = readTo(payload.data);
  const subject = payload.data?.subject ?? null;
  const body = payload.data?.text ?? payload.data?.html ?? null;
  const occurredAt = payload.created_at ?? new Date().toISOString();

  if (!fromEmail) {
    // Nothing to do — acknowledge so Resend doesn't retry forever.
    return NextResponse.json({ ok: true, ignored: "missing_from" });
  }

  const admin = createAdminClient();

  // Find the most recent outbound message we sent to this address. That tells
  // us which workspace + contact this reply belongs to.
  const { data: outbound } = await admin
    .from("messages")
    .select("id, organization_id, contact_id, campaign_id, contacts(email)")
    .eq("direction", "outbound")
    .in("status", ["sent", "delivered", "opened", "clicked"])
    .order("sent_at", { ascending: false, nullsFirst: false })
    .limit(50);

  type OutboundRow = {
    id: string;
    organization_id: string;
    contact_id: string;
    campaign_id: string | null;
    contacts: { email: string | null } | { email: string | null }[] | null;
  };

  const match = ((outbound ?? []) as OutboundRow[]).find((row) => {
    const contactRaw = row.contacts;
    const contact = Array.isArray(contactRaw) ? contactRaw[0] : contactRaw;
    return contact?.email && contact.email.toLowerCase() === fromEmail;
  });

  if (!match) {
    return NextResponse.json({ ok: true, ignored: "no_matching_contact" });
  }

  // Record the reply event so the existing trigger updates statuses + pauses
  // every active enrollment for this contact.
  await admin.from("email_events").insert({
    message_id: match.id,
    external_id: payload.data?.message_id ?? null,
    kind: "replied",
    raw: payload,
    occurred_at: occurredAt,
  });

  // Persist the reply itself so the campaign detail page can show the body.
  await admin.from("messages").insert({
    organization_id: match.organization_id,
    contact_id: match.contact_id,
    campaign_id: match.campaign_id,
    direction: "inbound",
    channel: "email",
    status: "replied",
    subject,
    body,
    external_id: payload.data?.message_id ?? null,
    sent_at: occurredAt,
    delivered_at: occurredAt,
  });

  return NextResponse.json({
    ok: true,
    matched_message: match.id,
    to: toEmail,
  });
}
