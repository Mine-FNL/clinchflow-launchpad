import { NextResponse, type NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";
import { checkRateLimit } from "@/lib/rate-limit";

// Per-IP sliding-window limits applied at the proxy layer. The first match
// wins. These are best-effort: state is in-process, so multi-region deploys
// will need a shared store (Upstash Redis / Vercel KV) for hard guarantees.
// Auth endpoints themselves (signup / login / forgot-password) are rate
// limited by Supabase Auth — set those quotas in the Supabase dashboard.
const RATE_LIMITED_PREFIXES: Array<{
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

export async function proxy(request: NextRequest) {
  const limited = applyRateLimit(request);
  if (limited) return limited;
  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
