import { describe, expect, it } from "vitest";

import { DEFAULT_BRAND_COLOR, isValidHexColor, normalizeBrandColor } from "./brand";

describe("isValidHexColor", () => {
  it("accepts standard 6-digit hex", () => {
    expect(isValidHexColor("#7c3aed")).toBe(true);
    expect(isValidHexColor("#FFFFFF")).toBe(true);
  });

  it("accepts shorthand 3-digit hex", () => {
    expect(isValidHexColor("#fff")).toBe(true);
  });

  it("rejects missing hash", () => {
    expect(isValidHexColor("7c3aed")).toBe(false);
  });

  it("rejects non-hex characters", () => {
    expect(isValidHexColor("#zzzzzz")).toBe(false);
  });

  it("rejects nullish or empty input", () => {
    expect(isValidHexColor(null)).toBe(false);
    expect(isValidHexColor(undefined)).toBe(false);
    expect(isValidHexColor("")).toBe(false);
  });
});

describe("normalizeBrandColor", () => {
  it("returns the trimmed lowercased value when valid", () => {
    expect(normalizeBrandColor("  #ABCDEF  ")).toBe("#abcdef");
  });

  it("falls back to the default when invalid", () => {
    expect(normalizeBrandColor("not-a-color")).toBe(DEFAULT_BRAND_COLOR);
    expect(normalizeBrandColor(null)).toBe(DEFAULT_BRAND_COLOR);
  });
});
