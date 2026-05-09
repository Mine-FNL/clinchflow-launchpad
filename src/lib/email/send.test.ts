import { describe, expect, it } from "vitest";

import { __testFormatFromHeader as formatFromHeader } from "./send";

describe("formatFromHeader", () => {
  it("returns the bare address when no name is provided", () => {
    expect(formatFromHeader("hello@acme.com", null)).toBe("hello@acme.com");
  });

  it("formats `Name <email>` for plain names", () => {
    expect(formatFromHeader("hello@acme.com", "Acme Outreach")).toBe(
      "Acme Outreach <hello@acme.com>",
    );
  });

  it("quotes names that contain RFC 5322 special chars", () => {
    expect(formatFromHeader("hi@acme.com", "Acme, Inc.")).toBe('"Acme, Inc." <hi@acme.com>');
    expect(formatFromHeader("hi@acme.com", "Smith (Doe)")).toBe('"Smith (Doe)" <hi@acme.com>');
    expect(formatFromHeader("hi@acme.com", "user@example")).toBe('"user@example" <hi@acme.com>');
  });

  it("escapes embedded double quotes inside a quoted name", () => {
    expect(formatFromHeader("hi@acme.com", 'Mr. "Quoted" Name')).toBe(
      '"Mr. \\"Quoted\\" Name" <hi@acme.com>',
    );
  });
});
