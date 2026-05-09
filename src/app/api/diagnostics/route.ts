import { NextResponse, type NextRequest } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { getDeploymentVersion, getDiagnosticsToken } from "@/lib/env";

// Operational diagnostics for the deploy agent / on-call engineer. Returns
// which integrations are wired (booleans only — never values), the deployed
// commit SHA, and a live database ping. Gated by DIAGNOSTICS_TOKEN to keep
// the surface from being a free recon endpoint; if the env var is unset the
// route refuses to answer at all.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function authorize(request: NextRequest): Promise<{ ok: boolean; configured: boolean }> {
  const secret = getDiagnosticsToken();
  if (!secret) return { ok: false, configured: false };
  const auth = request.headers.get("authorization");
  if (!auth) return { ok: false, configured: true };
  return { ok: auth === `Bearer ${secret}`, configured: true };
}

async function pingDatabase(): Promise<boolean> {
  try {
    const admin = createAdminClient();
    // `head: true` skips the row payload — we only care that Postgres
    // accepted the read. Limit to one row to keep the cost trivial.
    const { error } = await admin
      .from("organizations")
      .select("id", { count: "exact", head: true })
      .limit(1);
    return !error;
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const auth = await authorize(request);
  if (!auth.configured) {
    return NextResponse.json(
      { error: "diagnostics not configured" },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
  if (!auth.ok) {
    return NextResponse.json(
      { error: "unauthorized" },
      { status: 401, headers: { "cache-control": "no-store" } },
    );
  }

  const integrations = {
    supabase_url: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabase_anon_key: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    supabase_service_role: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    resend_api: Boolean(process.env.RESEND_API_KEY),
    resend_from: Boolean(process.env.RESEND_FROM_EMAIL),
    resend_from_name: Boolean(process.env.RESEND_FROM_NAME),
    resend_webhook: Boolean(process.env.RESEND_WEBHOOK_SECRET),
    resend_inbound_webhook: Boolean(process.env.RESEND_INBOUND_WEBHOOK_SECRET),
    sentry_dsn: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN ?? process.env.SENTRY_DSN),
    cron_secret: Boolean(process.env.CRON_SECRET),
    app_url: Boolean(process.env.NEXT_PUBLIC_APP_URL),
  };

  const databaseOk = await pingDatabase();

  return NextResponse.json(
    {
      ok: databaseOk,
      version: getDeploymentVersion(),
      time: new Date().toISOString(),
      database: { ok: databaseOk },
      integrations,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
