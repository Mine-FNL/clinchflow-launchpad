import { afterEach, describe, expect, it } from "vitest";

import {
  getAppUrl,
  getCronSecret,
  getDiagnosticsToken,
  getResendConfig,
  getResendInboundWebhookSecret,
  getResendWebhookSecret,
  getSupabaseAnonKey,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
  getDeploymentVersion,
} from "./env";

// Snapshot the original env so each test can restore it. env.ts reads from
// process.env at call time (not at import time), so mutating it inside a
// test cleanly simulates a missing variable.
const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  // Wipe everything we touched, then restore the original snapshot. This
  // matters because vitest reuses the same Node process across files.
  for (const key of Object.keys(process.env)) {
    delete process.env[key];
  }
  Object.assign(process.env, ORIGINAL_ENV);
});

function clearEnv(keys: string[]) {
  for (const key of keys) delete process.env[key];
}

describe("env helpers — fail-fast on missing required variables", () => {
  it("getSupabaseUrl throws with a clear message when NEXT_PUBLIC_SUPABASE_URL is unset", () => {
    clearEnv(["NEXT_PUBLIC_SUPABASE_URL"]);
    expect(() => getSupabaseUrl()).toThrow(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL/,
    );
  });

  it("getSupabaseAnonKey throws with a clear message when the anon key is unset", () => {
    clearEnv(["NEXT_PUBLIC_SUPABASE_ANON_KEY"]);
    expect(() => getSupabaseAnonKey()).toThrow(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY/,
    );
  });

  it("getSupabaseServiceRoleKey throws when SUPABASE_SERVICE_ROLE_KEY is unset", () => {
    clearEnv(["SUPABASE_SERVICE_ROLE_KEY"]);
    expect(() => getSupabaseServiceRoleKey()).toThrow(
      /Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY/,
    );
  });

  it("treats empty strings as missing (defends against `KEY=` in .env)", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "";
    expect(() => getSupabaseUrl()).toThrow(/Missing required environment variable/);
  });

  it("returns the value when the variable is set", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-key";
    expect(getSupabaseUrl()).toBe("https://example.supabase.co");
    expect(getSupabaseAnonKey()).toBe("anon-key");
    expect(getSupabaseServiceRoleKey()).toBe("service-key");
  });
});

describe("env helpers — optional variables", () => {
  it("getAppUrl falls back to localhost in dev when NEXT_PUBLIC_APP_URL is unset", () => {
    clearEnv(["NEXT_PUBLIC_APP_URL"]);
    expect(getAppUrl()).toBe("http://localhost:3000");
  });

  it("getAppUrl honours the configured production URL", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://app.example.com";
    expect(getAppUrl()).toBe("https://app.example.com");
  });

  it("getCronSecret / getDiagnosticsToken / getResendWebhookSecret return null when unset", () => {
    clearEnv([
      "CRON_SECRET",
      "DIAGNOSTICS_TOKEN",
      "RESEND_WEBHOOK_SECRET",
      "RESEND_INBOUND_WEBHOOK_SECRET",
    ]);
    expect(getCronSecret()).toBeNull();
    expect(getDiagnosticsToken()).toBeNull();
    expect(getResendWebhookSecret()).toBeNull();
    expect(getResendInboundWebhookSecret()).toBeNull();
  });

  it("returns the configured values when set", () => {
    process.env.CRON_SECRET = "cron-secret";
    process.env.DIAGNOSTICS_TOKEN = "diag";
    process.env.RESEND_WEBHOOK_SECRET = "whsec_abc";
    process.env.RESEND_INBOUND_WEBHOOK_SECRET = "whsec_def";
    expect(getCronSecret()).toBe("cron-secret");
    expect(getDiagnosticsToken()).toBe("diag");
    expect(getResendWebhookSecret()).toBe("whsec_abc");
    expect(getResendInboundWebhookSecret()).toBe("whsec_def");
  });
});

describe("env helpers — Resend config shape", () => {
  it("returns null when RESEND_API_KEY or RESEND_FROM_EMAIL is missing", () => {
    clearEnv(["RESEND_API_KEY", "RESEND_FROM_EMAIL", "RESEND_FROM_NAME"]);
    expect(getResendConfig()).toBeNull();

    process.env.RESEND_API_KEY = "re_xxx";
    // From email still missing.
    expect(getResendConfig()).toBeNull();
  });

  it("returns the full config when both are set, with fromName trimmed or null", () => {
    process.env.RESEND_API_KEY = "re_xxx";
    process.env.RESEND_FROM_EMAIL = "hello@example.com";
    clearEnv(["RESEND_FROM_NAME"]);
    expect(getResendConfig()).toEqual({
      apiKey: "re_xxx",
      from: "hello@example.com",
      fromName: null,
    });

    process.env.RESEND_FROM_NAME = "  Acme Outreach  ";
    expect(getResendConfig()).toMatchObject({ fromName: "Acme Outreach" });

    process.env.RESEND_FROM_NAME = "   ";
    expect(getResendConfig()).toMatchObject({ fromName: null });
  });
});

describe("env helpers — deployment version stamp", () => {
  it("prefers VERCEL_GIT_COMMIT_SHA when present", () => {
    process.env.VERCEL_GIT_COMMIT_SHA = "vercel-sha";
    process.env.GIT_COMMIT_SHA = "generic-sha";
    process.env.SOURCE_VERSION = "src-version";
    expect(getDeploymentVersion()).toBe("vercel-sha");
  });

  it("falls back to GIT_COMMIT_SHA then SOURCE_VERSION then 'unknown'", () => {
    clearEnv(["VERCEL_GIT_COMMIT_SHA", "GIT_COMMIT_SHA", "SOURCE_VERSION"]);
    expect(getDeploymentVersion()).toBe("unknown");

    process.env.GIT_COMMIT_SHA = "generic-sha";
    expect(getDeploymentVersion()).toBe("generic-sha");
    clearEnv(["GIT_COMMIT_SHA"]);
    process.env.SOURCE_VERSION = "src-version";
    expect(getDeploymentVersion()).toBe("src-version");
  });
});
