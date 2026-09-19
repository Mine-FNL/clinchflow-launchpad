import { afterEach, describe, expect, it } from "vitest";

import { checkBearerSecret } from "./auth";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  for (const key of Object.keys(process.env)) delete process.env[key];
  Object.assign(process.env, ORIGINAL_ENV);
});

function fakeRequest(headers: Record<string, string>) {
  return {
    headers: {
      get(name: string) {
        return headers[name.toLowerCase()] ?? null;
      },
    },
  } as unknown as Parameters<typeof checkBearerSecret>[0];
}

describe("checkBearerSecret — cron + diagnostics auth", () => {
  it("returns configured=false when the env var is unset", () => {
    delete process.env.CRON_SECRET;
    const r = checkBearerSecret(fakeRequest({}), "CRON_SECRET");
    expect(r).toEqual({ ok: false, configured: false });
  });

  it("returns configured=true but ok=false when the header is missing", () => {
    process.env.CRON_SECRET = "secret-1";
    const r = checkBearerSecret(fakeRequest({}), "CRON_SECRET");
    expect(r).toEqual({ ok: false, configured: true });
  });

  it("returns ok=false when the header is the wrong bearer", () => {
    process.env.CRON_SECRET = "secret-1";
    const r = checkBearerSecret(fakeRequest({ authorization: "Bearer wrong" }), "CRON_SECRET");
    expect(r).toEqual({ ok: false, configured: true });
  });

  it("returns ok=true when the header matches exactly", () => {
    process.env.CRON_SECRET = "secret-1";
    const r = checkBearerSecret(fakeRequest({ authorization: "Bearer secret-1" }), "CRON_SECRET");
    expect(r).toEqual({ ok: true, configured: true });
  });

  it("is case-sensitive on the secret (no clever case folding)", () => {
    process.env.DIAGNOSTICS_TOKEN = "DiAgNoStIcS";
    const lower = checkBearerSecret(
      fakeRequest({ authorization: "Bearer diagnostics" }),
      "DIAGNOSTICS_TOKEN",
    );
    expect(lower.ok).toBe(false);
    const upper = checkBearerSecret(
      fakeRequest({ authorization: "Bearer DiAgNoStIcS" }),
      "DIAGNOSTICS_TOKEN",
    );
    expect(upper.ok).toBe(true);
  });

  it("requires the Bearer scheme prefix", () => {
    process.env.CRON_SECRET = "secret-1";
    // No prefix — must reject.
    const r = checkBearerSecret(fakeRequest({ authorization: "secret-1" }), "CRON_SECRET");
    expect(r.ok).toBe(false);
    // Different scheme — must reject.
    const r2 = checkBearerSecret(fakeRequest({ authorization: `Basic secret-1` }), "CRON_SECRET");
    expect(r2.ok).toBe(false);
  });

  it("does not accept whitespace-padded secrets", () => {
    process.env.CRON_SECRET = "secret-1";
    const r = checkBearerSecret(
      fakeRequest({ authorization: "Bearer  secret-1" }), // double space
      "CRON_SECRET",
    );
    expect(r.ok).toBe(false);
  });
});
