import { beforeEach, describe, expect, it } from "vitest";

import { checkRateLimit, resetRateLimitStore } from "./rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("allows hits up to the limit and reports remaining", () => {
    let now = 1000;
    const tick = () => now;
    const opts = { windowMs: 60_000, limit: 3, now: tick };

    expect(checkRateLimit("ip-1", opts)).toMatchObject({ ok: true, remaining: 2 });
    expect(checkRateLimit("ip-1", opts)).toMatchObject({ ok: true, remaining: 1 });
    expect(checkRateLimit("ip-1", opts)).toMatchObject({ ok: true, remaining: 0 });
  });

  it("blocks hits past the limit until the oldest expires", () => {
    let now = 1000;
    const opts = (current: number) => ({
      windowMs: 60_000,
      limit: 2,
      now: () => current,
    });

    expect(checkRateLimit("ip-2", opts(now))).toMatchObject({ ok: true });
    now = 2000;
    expect(checkRateLimit("ip-2", opts(now))).toMatchObject({ ok: true });
    now = 3000;
    expect(checkRateLimit("ip-2", opts(now))).toMatchObject({ ok: false });

    // Move past the oldest hit's expiry.
    now = 1_000 + 60_000 + 1;
    expect(checkRateLimit("ip-2", opts(now))).toMatchObject({ ok: true });
  });

  it("scopes by key", () => {
    const opts = { windowMs: 60_000, limit: 1, now: () => 1000 };
    expect(checkRateLimit("ip-a", opts).ok).toBe(true);
    expect(checkRateLimit("ip-a", opts).ok).toBe(false);
    expect(checkRateLimit("ip-b", opts).ok).toBe(true);
  });

  it("returns ok=false immediately when limit is 0 or negative", () => {
    expect(checkRateLimit("ip-3", { windowMs: 1000, limit: 0 })).toMatchObject({ ok: false });
    expect(checkRateLimit("ip-3", { windowMs: 1000, limit: -5 })).toMatchObject({ ok: false });
  });

  it("reports a resetAt that points forward in time", () => {
    const opts = { windowMs: 5_000, limit: 1, now: () => 10_000 };
    const first = checkRateLimit("ip-4", opts);
    expect(first.resetAt).toBe(10_000 + 5_000);

    const second = checkRateLimit("ip-4", opts);
    expect(second.ok).toBe(false);
    expect(second.resetAt).toBe(10_000 + 5_000);
  });
});
