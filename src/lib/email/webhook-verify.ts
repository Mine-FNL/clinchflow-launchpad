import { createHmac, timingSafeEqual } from "node:crypto";

// Resend uses Svix for webhook delivery. Verify the signature header against
// the configured `whsec_…` secret.
// https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests

export interface SvixHeaders {
  id: string;
  timestamp: string;
  signature: string;
}

export function verifySvixSignature(
  rawBody: string,
  secret: string,
  headers: SvixHeaders,
): boolean {
  if (!secret.startsWith("whsec_")) return false;
  const key = Buffer.from(secret.slice("whsec_".length), "base64");
  const signedPayload = `${headers.id}.${headers.timestamp}.${rawBody}`;
  const expected = createHmac("sha256", key).update(signedPayload).digest("base64");

  // Header may contain multiple space-separated signatures like "v1,base64sig v1,base64sig2".
  return headers.signature
    .split(" ")
    .map((part) => part.split(",")[1])
    .filter((value): value is string => Boolean(value))
    .some((candidate) => {
      const a = Buffer.from(candidate);
      const b = Buffer.from(expected);
      return a.length === b.length && timingSafeEqual(a, b);
    });
}

export function isWithinClockSkew(timestamp: string, windowSeconds = 5 * 60): boolean {
  const ageSeconds = Math.abs(Date.now() / 1000 - Number(timestamp));
  return Number.isFinite(ageSeconds) && ageSeconds <= windowSeconds;
}
