// Workspace send-window helper.
//
// Given an org's window config + a moment in time, returns whether the
// sequencer is allowed to fire right now. The window is expressed in the
// workspace's IANA timezone; we use Intl.DateTimeFormat to convert without
// pulling in a date library.
//
// All four fields nullable: if any of start hour, end hour, or timezone is
// missing, the window check is a no-op (returns true). Days defaults to all
// days of the week.

export type WeekdayCode = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

export const WEEKDAY_ORDER: ReadonlyArray<WeekdayCode> = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
];

const VALID_DAYS = new Set<WeekdayCode>(WEEKDAY_ORDER);

export interface SendWindowConfig {
  start_hour: number | null;
  end_hour: number | null;
  timezone: string | null;
  days: string | null;
}

export function parseDays(value: string | null | undefined): Set<WeekdayCode> {
  if (!value) return new Set(WEEKDAY_ORDER);
  const parts = value
    .toLowerCase()
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is WeekdayCode => VALID_DAYS.has(s as WeekdayCode));
  if (parts.length === 0) return new Set(WEEKDAY_ORDER);
  return new Set(parts);
}

interface InTimezone {
  hour: number;
  weekday: WeekdayCode;
}

/**
 * Reads the hour and weekday of `at` interpreted in the given IANA tz.
 * Returns null if the timezone is invalid.
 */
export function describeMomentInTimezone(at: Date, timezone: string): InTimezone | null {
  try {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      hour12: false,
      weekday: "short",
    });
    const parts = fmt.formatToParts(at);
    const hourPart = parts.find((p) => p.type === "hour");
    const weekdayPart = parts.find((p) => p.type === "weekday");
    if (!hourPart || !weekdayPart) return null;
    const hour = Number.parseInt(hourPart.value, 10);
    if (!Number.isFinite(hour)) return null;
    // formatToParts returns "Mon" / "Tue" / etc.
    const weekday = weekdayPart.value.slice(0, 3).toLowerCase() as WeekdayCode;
    if (!VALID_DAYS.has(weekday)) return null;
    return { hour, weekday };
  } catch {
    return null;
  }
}

export interface SendWindowDecision {
  allowed: boolean;
  reason?: "no_window" | "wrong_day" | "outside_hours" | "invalid_timezone";
}

/**
 * Decides whether the cron may fire a send right now under `config`.
 *
 * Rules:
 *   - All four fields nullable → no window, always allowed.
 *   - Days CSV restricts which weekdays are eligible.
 *   - Hours are inclusive of start, exclusive of end. start > end means the
 *     window crosses midnight (e.g. 22-06 = 10pm to 6am).
 */
export function isWithinSendWindow(at: Date, config: SendWindowConfig): SendWindowDecision {
  const { start_hour, end_hour, timezone, days } = config;
  if (start_hour == null || end_hour == null || !timezone) {
    return { allowed: true, reason: "no_window" };
  }
  const moment = describeMomentInTimezone(at, timezone);
  if (!moment) return { allowed: true, reason: "invalid_timezone" };

  const allowedDays = parseDays(days);
  if (!allowedDays.has(moment.weekday)) return { allowed: false, reason: "wrong_day" };

  const { hour } = moment;
  if (start_hour === end_hour) {
    // Treat equal start/end as a closed window — explicit no-send block.
    return { allowed: false, reason: "outside_hours" };
  }
  const within =
    start_hour < end_hour
      ? hour >= start_hour && hour < end_hour
      : hour >= start_hour || hour < end_hour; // crosses midnight
  return within ? { allowed: true } : { allowed: false, reason: "outside_hours" };
}
