import { describe, expect, it } from "vitest";

import { cn, formatDate } from "./utils";

describe("cn (class-name merger)", () => {
  it("merges multiple class strings", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("deduplicates overlapping Tailwind classes (twMerge behavior)", () => {
    // twMerge: when the same property is set by two classes, the
    // later one wins. So `p-2` and `p-4` resolve to `p-4`.
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("preserves non-conflicting Tailwind classes", () => {
    expect(cn("text-red-500", "bg-blue-200")).toBe("text-red-500 bg-blue-200");
  });

  it("handles falsy values (null, false, undefined)", () => {
    expect(cn("a", null, false, undefined, "b")).toBe("a b");
  });

  it("handles arrays and nested arrays", () => {
    expect(cn("a", ["b", "c"], [["d"]])).toBe("a b c d");
  });
});

describe("formatDate", () => {
  it("formats a string ISO date", () => {
    const result = formatDate("2026-05-12T10:00:00Z");
    // Format is locale-dependent; just verify it produces a non-empty
    // string with the year present.
    expect(result).toContain("2026");
  });

  it("formats a Date object", () => {
    const result = formatDate(new Date("2026-12-25T10:00:00Z"));
    expect(result).toContain("2026");
  });

  it("produces the same output for string and Date forms of the same time", () => {
    const a = formatDate("2026-05-12T10:00:00Z");
    const b = formatDate(new Date("2026-05-12T10:00:00Z"));
    expect(a).toBe(b);
  });
});
