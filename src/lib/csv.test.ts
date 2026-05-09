import { describe, expect, it } from "vitest";

import { buildCsv, parseCsv } from "./csv";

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

describe("buildCsv", () => {
  it("emits a header and rows separated by newlines", () => {
    expect(buildCsv(["email", "first_name"], [["jane@example.com", "Jane"]])).toBe(
      "email,first_name\njane@example.com,Jane\n",
    );
  });

  it("quotes fields containing commas, quotes, and newlines", () => {
    const csv = buildCsv(
      ["company", "note"],
      [
        ["Acme, Inc.", 'She said "hi"'],
        ["Beta", "line one\nline two"],
      ],
    );
    expect(csv).toBe(
      'company,note\n"Acme, Inc.","She said ""hi"""\nBeta,"line one\nline two"\n',
    );
  });

  it("renders null and undefined as empty cells", () => {
    expect(buildCsv(["a", "b", "c"], [[null, undefined, "x"]])).toBe("a,b,c\n,,x\n");
  });

  it("guards against CSV formula injection by prefixing with a single quote", () => {
    const csv = buildCsv(
      ["email", "company", "note", "phone"],
      [
        ["=cmd|'/c calc'!A1", "+SUM(A1:A9)", "-2+3", "@SUM(1,1)"],
        ["\tleading tab", "\rleading cr", "normal", "user=bad"],
      ],
    );
    const parsed = parseCsv(csv);
    // Header row is unchanged; every dangerous leading char gets prefixed
    // with a single quote so spreadsheets render it as text.
    expect(parsed[1][0]).toBe("'=cmd|'/c calc'!A1");
    expect(parsed[1][1]).toBe("'+SUM(A1:A9)");
    expect(parsed[1][2]).toBe("'-2+3");
    expect(parsed[1][3]).toBe("'@SUM(1,1)");
    expect(parsed[2][0]).toBe("'\tleading tab");
    expect(parsed[2][1]).toBe("'\rleading cr");
    expect(parsed[2][2]).toBe("normal");
    // The dangerous char must be at the START of the cell. "user=bad" is fine.
    expect(parsed[2][3]).toBe("user=bad");
  });

  it("round-trips through parseCsv for normal data", () => {
    const header = ["email", "first_name", "company"];
    const rows = [
      ["jane@example.com", "Jane", "Acme, Inc."],
      ["john@example.com", "John", ""],
    ];
    const csv = buildCsv(header, rows);
    expect(parseCsv(csv)).toEqual([header, ...rows]);
  });
});
