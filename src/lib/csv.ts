// Minimal CSV parser. Handles quoted fields with embedded commas and the
// standard double-quote escaping. Not RFC-4180 perfect (e.g. doesn't try to
// disambiguate "lone CR" line endings inside a quoted field across very large
// inputs), but covers exports from Google Sheets, HubSpot, etc.

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      current.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      current.push(field);
      rows.push(current);
      current = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || current.length > 0) {
    current.push(field);
    rows.push(current);
  }
  return rows.filter((row) => row.some((cell) => cell.trim() !== ""));
}

// Encodes a single field per RFC-4180: wrap in quotes when the value contains
// a delimiter, quote, or newline, and escape internal quotes by doubling them.
// Plain values pass through unchanged.
//
// Also guards against CSV formula injection (CWE-1236): if a field starts with
// =, +, -, @, tab, or carriage return, Excel/Sheets will evaluate it as a
// formula on open. Prefix those with a single quote so the spreadsheet treats
// them as literal text. The leading `'` is invisible to most readers and is
// the standard mitigation recommended by OWASP.
function encodeCsvField(value: unknown): string {
  if (value == null) return "";
  let str = String(value);
  if (str.length > 0 && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function buildCsv(header: readonly string[], rows: readonly (readonly unknown[])[]): string {
  const lines: string[] = [header.map(encodeCsvField).join(",")];
  for (const row of rows) {
    lines.push(row.map(encodeCsvField).join(","));
  }
  return `${lines.join("\n")}\n`;
}
