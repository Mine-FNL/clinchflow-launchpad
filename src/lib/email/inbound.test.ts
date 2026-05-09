import { describe, expect, it } from "vitest";

import { extractEmailAddress, extractFirstAddress } from "./inbound";

describe("extractEmailAddress", () => {
  it("returns null for empty / nullish input", () => {
    expect(extractEmailAddress(null)).toBeNull();
    expect(extractEmailAddress(undefined)).toBeNull();
    expect(extractEmailAddress("")).toBeNull();
    expect(extractEmailAddress("   ")).toBeNull();
  });

  it("extracts the address from a Name <email> header", () => {
    expect(extractEmailAddress("Jane Doe <Jane@Example.com>")).toBe("jane@example.com");
  });

  it("extracts a bare address and lowercases it", () => {
    expect(extractEmailAddress("Jane@Example.COM")).toBe("jane@example.com");
  });

  it("returns null when the value isn't email-shaped", () => {
    expect(extractEmailAddress("not an email")).toBeNull();
    expect(extractEmailAddress("missingatsign.com")).toBeNull();
  });

  it("trims surrounding whitespace", () => {
    expect(extractEmailAddress("  jane@example.com  ")).toBe("jane@example.com");
  });
});

describe("extractFirstAddress", () => {
  it("walks an array and returns the first parseable address", () => {
    expect(extractFirstAddress(["", "not-an-email", "Jane <jane@example.com>"])).toBe(
      "jane@example.com",
    );
  });

  it("delegates to extractEmailAddress for scalars", () => {
    expect(extractFirstAddress("john@example.com")).toBe("john@example.com");
  });

  it("returns null when no address is parseable", () => {
    expect(extractFirstAddress(["not-email", ""])).toBeNull();
    expect(extractFirstAddress(null)).toBeNull();
  });
});
