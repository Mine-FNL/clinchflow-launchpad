import { describe, expect, it } from "vitest";

import { parseCsv } from "./csv";

describe("parseCsv", () => {
  it("parses a simple csv with a header row", () => {
    const input = "email,first_name\njane@example.com,Jane\njohn@example.com,John";
    expect(parseCsv(input)).toEqual([
      ["email", "first_name"],
      ["jane@example.com", "Jane"],
      ["john@example.com", "John"],
    ]);
  });

  it("handles quoted fields with embedded commas", () => {
    const input = 'email,company\njane@example.com,"Acme, Inc."';
    expect(parseCsv(input)).toEqual([
      ["email", "company"],
      ["jane@example.com", "Acme, Inc."],
    ]);
  });

  it("handles double-quote escaping inside quoted fields", () => {
    const input = 'email,note\njane@example.com,"She said ""hi"""';
    expect(parseCsv(input)).toEqual([
      ["email", "note"],
      ["jane@example.com", 'She said "hi"'],
    ]);
  });

  it("handles \\r\\n line endings without producing empty rows", () => {
    const input = "email\r\njane@example.com\r\njohn@example.com\r\n";
    expect(parseCsv(input)).toEqual([["email"], ["jane@example.com"], ["john@example.com"]]);
  });

  it("skips fully blank rows but keeps rows with at least one non-blank cell", () => {
    const input = "email,first_name\n\njane@example.com,\n,Solo";
    expect(parseCsv(input)).toEqual([
      ["email", "first_name"],
      ["jane@example.com", ""],
      ["", "Solo"],
    ]);
  });

  it("returns an empty array for empty input", () => {
    expect(parseCsv("")).toEqual([]);
  });

  it("does not split on commas inside multi-line quoted fields", () => {
    const input = 'email,note\njane@example.com,"line one\nline two"';
    expect(parseCsv(input)).toEqual([
      ["email", "note"],
      ["jane@example.com", "line one\nline two"],
    ]);
  });
});
