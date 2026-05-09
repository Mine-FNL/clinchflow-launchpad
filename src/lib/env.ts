// Runtime env validation. Imported by code paths that need each variable —
// fails fast with a clear message instead of an obscure runtime error.

function required(key: string, value: string | undefined): string {
  if (!value || value.length === 0) {
    throw new Error(
      `Missing required environment variable: ${key}. Set it in .env.local for development or in your hosting provider for production.`,
    );
  }
  return value;
}

export function getSupabaseUrl(): string {
  return required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function getSupabaseAnonKey(): string {
  return required("NEXT_PUBLIC_SUPABASE_ANON_KEY", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabaseServiceRoleKey(): string {
  return required("SUPABASE_SERVICE_ROLE_KEY", process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export interface ResendConfig {
  apiKey: string;
  from: string;
  fromName: string | null;
}

export function getResendConfig(): ResendConfig | null {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return null;
  const fromName = process.env.RESEND_FROM_NAME?.trim() || null;
  return { apiKey, from, fromName };
}

export function getResendWebhookSecret(): string | null {
  return process.env.RESEND_WEBHOOK_SECRET ?? null;
}

export function getResendInboundWebhookSecret(): string | null {
  return process.env.RESEND_INBOUND_WEBHOOK_SECRET ?? null;
}

export function getCronSecret(): string | null {
  return process.env.CRON_SECRET ?? null;
}

export function getDiagnosticsToken(): string | null {
  return process.env.DIAGNOSTICS_TOKEN ?? null;
}

// Best-effort version stamp surfaced by the diagnostics endpoint. Vercel
// injects VERCEL_GIT_COMMIT_SHA at build time; we fall back to a marker so
// the field is always present.
export function getDeploymentVersion(): string {
  return (
    process.env.VERCEL_GIT_COMMIT_SHA ??
    process.env.GIT_COMMIT_SHA ??
    process.env.SOURCE_VERSION ??
    "unknown"
  );
}
