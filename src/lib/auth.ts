// Shared authorization helpers for routes that gate on a single bearer
// secret (Vercel cron, the diagnostics endpoint). Extracted so we can unit
// test the auth boundary without spinning up the full Next.js request
// pipeline — and so the same code path can't drift between cron and
// diagnostics.

import type { NextRequest } from "next/server";

/**
 * Verifies that the request carries `Authorization: Bearer <secret>` and
 * that `<secret>` matches `process.env[name]`. Returns:
 *   - `ok: false, configured: false` when the env var is unset (the
 *     caller should respond 503 — running without a secret is a deploy
 *     misconfiguration, not a missing-credential situation).
 *   - `ok: false, configured: true` when the request didn't carry the
 *     expected header (caller should respond 401).
 *   - `ok: true` when the header matches.
 */
export function checkBearerSecret(
  request: Pick<NextRequest, "headers">,
  envName: string,
): { ok: boolean; configured: boolean } {
  const secret = process.env[envName];
  if (!secret) return { ok: false, configured: false };
  const auth = request.headers.get("authorization");
  if (!auth) return { ok: false, configured: true };
  return { ok: auth === `Bearer ${secret}`, configured: true };
}
