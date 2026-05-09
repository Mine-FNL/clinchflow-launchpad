import { describe, expect, it } from "vitest";

import { isWithinSendWindow, parseDays, WEEKDAY_ORDER } from "./send-window";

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
});
