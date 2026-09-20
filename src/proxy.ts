import { NextResponse, type NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";
import { checkRateLimit } from "@/lib/rate-limit";

// Per-IP sliding-window limits applied at the proxy layer. The first match
// wins. These are best-effort: state is in-process, so multi-region deploys
// will need a shared store (Upstash Redis / Vercel KV) for hard guarantees.
// Auth endpoints themselves (signup / login / forgot-password) are rate
// limited by Supabase Auth — set those quotas in the Supabase dashboard.
export const RATE_LIMITED_PREFIXES: Array<{
  prefix: string;
  windowMs: number;
  limit: number;
  label: string;
}> = [
  // Token-based public surfaces — limit to deter token enumeration.
  { prefix: "/u/", windowMs: 60_000, limit: 30, label: "unsubscribe" },
  { prefix: "/o/", windowMs: 60_000, limit: 60, label: "onboarding-viewer" },
  { prefix: "/invite/", windowMs: 60_000, limit: 30, label: "invite" },
  // Supabase auth code exchange — modest limit to deter abuse.
  { prefix: "/auth/callback", windowMs: 60_000, limit: 30, label: "auth-callback" },
  // Bearer-secret-gated surfaces — slower limit since legitimate clients
  // (Vercel cron, on-call engineer) call rarely. The bearer secret is
  // the primary auth gate; this rate limit just stops a compromised
  // secret from hammering the endpoint or a brute-force from filling
  // logs.
  { prefix: "/api/cron/", windowMs: 60_000, limit: 10, label: "cron" },
  { prefix: "/api/diagnostics", windowMs: 60_000, limit: 10, label: "diagnostics" },
];

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    // X-Forwarded-For may be a comma-separated list — take the first.
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

function applyRateLimit(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  const matched = RATE_LIMITED_PREFIXES.find(({ prefix }) => pathname.startsWith(prefix));
  if (!matched) return null;

  const ip = getClientIp(request);
  const result = checkRateLimit(`${matched.label}:${ip}`, {
    windowMs: matched.windowMs,
    limit: matched.limit,
  });
  if (result.ok) return null;

  const retryAfter = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000));
  return new NextResponse("Too many requests", {
    status: 429,
    headers: {
      "Retry-After": String(retryAfter),
      "X-RateLimit-Limit": String(matched.limit),
      "X-RateLimit-Remaining": "0",
      "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
    },
  });
}

// Mints a fresh CSP nonce per request. The nonce is stamped on:
//   - the outgoing request headers (consumed by layouts / server components
//     via `headers()` so they can pass it to <Script nonce={...} />), and
//   - the response's `Content-Security-Policy` header (the script-src
//     `'nonce-<value>'` directive opens a one-shot exception for that
//     specific inline block).
//
// Using a per-request nonce means `'unsafe-inline'` can stay out of the
// global CSP, which is the whole point — it removes an entire class of
// stored XSS paths through inline event handlers like onclick="...".
function mintCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  // base64url without padding keeps the header ASCII-clean.
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export async function proxy(request: NextRequest) {
  const limited = applyRateLimit(request);
  if (limited) return limited;

  // Always mint a nonce, even for routes that aren't under the strict CSP
  // matchers — keeps header parsing uniform and avoids accidental leaks.
  const nonce = mintCspNonce();
  const forwardedHeaders = new Headers(request.headers);
  forwardedHeaders.set("x-csp-nonce", nonce);

  return updateSession(request, forwardedHeaders, nonce);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
