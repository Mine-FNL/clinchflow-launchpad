import { afterEach, describe, expect, it, vi } from "vitest";

import {
  describeMomentInTimezone,
  isWithinSendWindow,
  parseDays,
  WEEKDAY_ORDER,
} from "./send-window";

const FULL_WEEK = "mon,tue,wed,thu,fri,sat,sun";

describe("parseDays", () => {
  it("returns the full week when input is null/empty", () => {
    expect(parseDays(null)).toEqual(new Set(WEEKDAY_ORDER));
    expect(parseDays("")).toEqual(new Set(WEEKDAY_ORDER));
  });

  it("trims whitespace and lowercases", () => {
    expect(parseDays(" Mon ,  TUE,wed")).toEqual(new Set(["mon", "tue", "wed"]));
  });

  it("ignores junk codes", () => {
    expect(parseDays("mon,xxx,fri")).toEqual(new Set(["mon", "fri"]));
  });

  it("falls back to full week when no valid codes survive parsing", () => {
    expect(parseDays("nope,nada")).toEqual(new Set(WEEKDAY_ORDER));
  });
});

describe("isWithinSendWindow", () => {
  it("allows everything when any of the four fields is missing", () => {
    expect(
      isWithinSendWindow(new Date(), {
        start_hour: null,
        end_hour: null,
        timezone: null,
        days: null,
      }),
    ).toMatchObject({ allowed: true, reason: "no_window" });
    expect(
      isWithinSendWindow(new Date(), {
        start_hour: 9,
        end_hour: 17,
        timezone: null,
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: true });
  });

  it("rejects when the workspace's local hour is outside the window", () => {
    // 2026-05-12T03:00:00Z = 06:00 in Asia/Qatar (UTC+3) — before 09:00 start
    const at = new Date("2026-05-12T03:00:00Z");
    expect(
      isWithinSendWindow(at, {
        start_hour: 9,
        end_hour: 17,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: false, reason: "outside_hours" });
  });

  it("allows when the workspace's local hour is inside the window", () => {
    // 2026-05-12T08:30:00Z = 11:30 Qatar time, Tuesday → inside Mon-Fri 9-17
    const at = new Date("2026-05-12T08:30:00Z");
    expect(
      isWithinSendWindow(at, {
        start_hour: 9,
        end_hour: 17,
        timezone: "Asia/Qatar",
        days: "mon,tue,wed,thu,fri",
      }),
    ).toMatchObject({ allowed: true });
  });

  it("rejects when the workspace's local day is excluded", () => {
    // 2026-05-08T08:30:00Z = 11:30 Qatar Friday — Qatar weekend Fri/Sat
    const at = new Date("2026-05-08T08:30:00Z");
    expect(
      isWithinSendWindow(at, {
        start_hour: 9,
        end_hour: 17,
        timezone: "Asia/Qatar",
        days: "sun,mon,tue,wed,thu",
      }),
    ).toMatchObject({ allowed: false, reason: "wrong_day" });
  });

  it("supports windows that cross midnight", () => {
    // start 22, end 6, so 23:00 local should be inside
    const at = new Date("2026-05-12T20:00:00Z"); // 23:00 Qatar
    expect(
      isWithinSendWindow(at, {
        start_hour: 22,
        end_hour: 6,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: true });
    // and 12:00 local should be outside
    const noon = new Date("2026-05-12T09:00:00Z"); // 12:00 Qatar
    expect(
      isWithinSendWindow(noon, {
        start_hour: 22,
        end_hour: 6,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: false, reason: "outside_hours" });
  });

  it("treats equal start and end as a closed window", () => {
    expect(
      isWithinSendWindow(new Date(), {
        start_hour: 12,
        end_hour: 12,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: false, reason: "outside_hours" });
  });

  it("treats invalid timezones as no-op (allow rather than block)", () => {
    expect(
      isWithinSendWindow(new Date(), {
        start_hour: 9,
        end_hour: 17,
        timezone: "Not/A_Real_Tz",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: true, reason: "invalid_timezone" });
  });

  it("handles a window that starts at 0 (midnight) and ends at 9", () => {
    // 2026-05-13T22:00:00Z = 01:00 Qatar (Wed). start=0, end=9 → inside.
    const at = new Date("2026-05-13T22:00:00Z");
    expect(
      isWithinSendWindow(at, {
        start_hour: 0,
        end_hour: 9,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: true });

    // 2026-05-13T07:00:00Z = 10:00 Qatar → outside (>=9 is not <9).
    const outside = new Date("2026-05-13T07:00:00Z");
    expect(
      isWithinSendWindow(outside, {
        start_hour: 0,
        end_hour: 9,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: false, reason: "outside_hours" });
  });

  it("handles the end of the window correctly (start=9, end=17, hour=17 is OUTSIDE)", () => {
    // The check is `hour < end_hour` (exclusive), so 17:00 is outside
    // a 9-17 window. This is a common off-by-one source.
    // 2026-05-12T14:00:00Z = 17:00 Qatar
    const at = new Date("2026-05-12T14:00:00Z");
    expect(
      isWithinSendWindow(at, {
        start_hour: 9,
        end_hour: 17,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: false, reason: "outside_hours" });

    // 16:30 should be inside (still 9-17)
    const inside = new Date("2026-05-12T13:30:00Z"); // 16:30 Qatar
    expect(
      isWithinSendWindow(inside, {
        start_hour: 9,
        end_hour: 17,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: true });
  });

  it("DST spring-forward: 2:30am on the skipped day is treated consistently (does not crash)", () => {
    // US "spring forward" 2026: Sunday 2026-03-08, 02:00 → 03:00.
    // 02:30 doesn't exist in America/New_York that day. Intl.DateTimeFormat
    // returns some valid representation; the function must not throw.
    // The decision's correctness is timezone-dependent; we just verify
    // it returns a valid decision and doesn't crash.
    const at = new Date("2026-03-08T07:30:00Z"); // ~02:30 EST before transition
    const decision = isWithinSendWindow(at, {
      start_hour: 0,
      end_hour: 23,
      timezone: "America/New_York",
      days: FULL_WEEK,
    });
    expect(decision).toBeDefined();
    expect(typeof decision.allowed).toBe("boolean");
  });

  it("DST fall-back: 1:30am on the repeated day is handled consistently", () => {
    // US "fall back" 2026: Sunday 2026-11-01, 02:00 → 01:00.
    // 01:30 occurs twice. Intl.DateTimeFormat picks one; the
    // function returns a valid decision.
    const at = new Date("2026-11-01T05:30:00Z"); // ~01:30 EDT or EST
    const decision = isWithinSendWindow(at, {
      start_hour: 0,
      end_hour: 6,
      timezone: "America/New_York",
      days: FULL_WEEK,
    });
    expect(decision).toBeDefined();
    expect(typeof decision.allowed).toBe("boolean");
  });

  it("cross-midnight window: 22-6 boundary cases", () => {
    // 2026-05-12T19:00:00Z = 22:00 Qatar → at start (inclusive) → inside
    const atStart = new Date("2026-05-12T19:00:00Z");
    expect(
      isWithinSendWindow(atStart, {
        start_hour: 22,
        end_hour: 6,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: true });

    // 2026-05-12T20:00:00Z = 23:00 Qatar → inside
    const at23 = new Date("2026-05-12T20:00:00Z");
    expect(
      isWithinSendWindow(at23, {
        start_hour: 22,
        end_hour: 6,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: true });

    // 2026-05-13T03:00:00Z = 06:00 Qatar → at end (exclusive) → OUTSIDE
    const atEnd = new Date("2026-05-13T03:00:00Z");
    expect(
      isWithinSendWindow(atEnd, {
        start_hour: 22,
        end_hour: 6,
        timezone: "Asia/Qatar",
        days: FULL_WEEK,
      }),
    ).toMatchObject({ allowed: false, reason: "outside_hours" });
  });

  it("returns the reason field so the UI can show why a send was skipped", () => {
    const at = new Date("2026-05-12T03:00:00Z"); // 06:00 Qatar — too early
    const decision = isWithinSendWindow(at, {
      start_hour: 9,
      end_hour: 17,
      timezone: "Asia/Qatar",
      days: FULL_WEEK,
    });
    expect(decision).toMatchObject({ allowed: false, reason: "outside_hours" });
  });
});

describe("describeMomentInTimezone — malformed Intl output guards", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const at = new Date("2026-05-12T08:30:00Z");

  it("returns null when the hour part is missing", () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([
      { type: "weekday", value: "Tue" },
    ]);
    expect(describeMomentInTimezone(at, "Asia/Qatar")).toBeNull();
  });

  it("returns null when the weekday part is missing", () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([
      { type: "hour", value: "11" },
    ]);
    expect(describeMomentInTimezone(at, "Asia/Qatar")).toBeNull();
  });

  it("returns null when the hour is not a finite number", () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([
      { type: "hour", value: "--" },
      { type: "weekday", value: "Tue" },
    ]);
    expect(describeMomentInTimezone(at, "Asia/Qatar")).toBeNull();
  });

  it("returns null when the weekday is not a recognised day code", () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([
      { type: "hour", value: "11" },
      { type: "weekday", value: "Foo" },
    ]);
    expect(describeMomentInTimezone(at, "Asia/Qatar")).toBeNull();
  });
});
