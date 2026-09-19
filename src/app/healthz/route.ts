import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Simple health check used by uptime monitors. Doesn't hit the database to
// avoid burning quota on every probe — Vercel and Supabase have their own
// dashboards for deeper checks. Runs on the Node.js runtime because Edge
// runtime is deprecated as of Next.js 16.3.
export function GET() {
  return NextResponse.json({ ok: true, ts: new Date().toISOString() });
}
