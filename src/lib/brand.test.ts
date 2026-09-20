import { describe, expect, it } from "vitest";

import { DEFAULT_BRAND_COLOR, isValidHexColor, normalizeBrandColor } from "./brand";

describe("isValidHexColor", () => {
  it("accepts the 6-digit hex format with hash", () => {
    expect(isValidHexColor("#7c3aed")).toBe(true);
    expect(isValidHexColor("#000000")).toBe(true);
    expect(isValidHexColor("#FFFFFF")).toBe(true);
  });

  it("accepts the 3-digit hex format with hash", () => {
    expect(isValidHexColor("#abc")).toBe(true);
    expect(isValidHexColor("#FFF")).toBe(true);
  });

  it("is case-insensitive on the hex digits", () => {
    expect(isValidHexColor("#ABCDEF")).toBe(true);
    expect(isValidHexColor("#abcdef")).toBe(true);
  });

  it("rejects hex without the leading hash", () => {
    expect(isValidHexColor("7c3aed")).toBe(false);
  });

  it("rejects 4-digit, 5-digit, 7-digit, 8-digit hex (only 3 and 6 are valid)", () => {
    expect(isValidHexColor("#abcd")).toBe(false);
    expect(isValidHexColor("#abcde")).toBe(false);
    expect(isValidHexColor("#abcdef0")).toBe(false);
    expect(isValidHexColor("#abcdef00")).toBe(false);
  });

  it("rejects non-hex characters (XSS via CSS injection)", () => {
    // This is the critical one: if a brand color of "red; background:url(javascript:...)"
    // were accepted, an attacker could inject CSS into every outbound email. The
    // strict regex must reject it.
    expect(isValidHexColor("red; background:url(javascript:alert(1))")).toBe(false);
    expect(isValidHexColor("#7c3aed; background:red")).toBe(false);
    expect(isValidHexColor('#7c3aed";')).toBe(false);
    expect(isValidHexColor("<script>")).toBe(false);
  });

  it("rejects hex with whitespace inside (not just trim-around)", () => {
    expect(isValidHexColor("# 7c3aed")).toBe(false);
    expect(isValidHexColor("#7c3 aed")).toBe(false);
  });

  it("accepts hex with surrounding whitespace (because callers .trim() first)", () => {
    // The function internally trims, so surrounding whitespace is OK.
    expect(isValidHexColor("  #7c3aed  ")).toBe(true);
  });

  it("rejects null and undefined", () => {
    expect(isValidHexColor(null)).toBe(false);
    expect(isValidHexColor(undefined)).toBe(false);
  });

  it("rejects non-string types (defensive)", () => {
    expect(isValidHexColor(42 as unknown as string)).toBe(false);
    expect(isValidHexColor({} as unknown as string)).toBe(false);
  });

  it("rejects empty string", () => {
    expect(isValidHexColor("")).toBe(false);
    expect(isValidHexColor("   ")).toBe(false);
  });
});

describe("normalizeBrandColor", () => {
  it("returns the canonicalized value for a valid 6-digit hex", () => {
    expect(normalizeBrandColor("#7C3AED")).toBe("#7c3aed");
  });

  it("returns the canonicalized value for a valid 3-digit hex", () => {
    expect(normalizeBrandColor("#ABC")).toBe("#abc");
  });

  it("returns the default color for any invalid input (safe fallback)", () => {
    expect(normalizeBrandColor(null)).toBe(DEFAULT_BRAND_COLOR);
    expect(normalizeBrandColor(undefined)).toBe(DEFAULT_BRAND_COLOR);
    expect(normalizeBrandColor("")).toBe(DEFAULT_BRAND_COLOR);
    expect(normalizeBrandColor("not-a-color")).toBe(DEFAULT_BRAND_COLOR);
    expect(normalizeBrandColor("red; background:url(javascript:alert(1))")).toBe(
      DEFAULT_BRAND_COLOR,
    );
    expect(normalizeBrandColor("<script>alert(1)</script>")).toBe(DEFAULT_BRAND_COLOR);
  });

  it("default color is the brand purple", () => {
    expect(DEFAULT_BRAND_COLOR).toBe("#7c3aed");
  });
});
