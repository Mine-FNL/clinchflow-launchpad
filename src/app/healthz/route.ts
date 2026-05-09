import { NextResponse } from "next/server";

export const runtime = "edge";

// Simple health check used by uptime monitors. Doesn't hit the database to
// avoid burning quota on every probe — Vercel and Supabase have their own
// dashboards for deeper checks.
export function GET() {
  return NextResponse.json({ ok: true, ts: new Date().toISOString() });
}
