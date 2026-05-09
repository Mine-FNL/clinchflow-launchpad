// Helpers for parsing the From / To headers an inbound email webhook delivers.
// Different ESPs serialise these differently — some send a bare address, some
// send `Name <email@domain>`, some send an array.

export function extractEmailAddress(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match `…<email@domain>` form first.
  const angle = trimmed.match(/<([^>]+)>/);
  if (angle && angle[1]) {
    return angle[1].trim().toLowerCase();
  }

  // Otherwise treat the whole thing as a bare address; only return it if it
  // looks like an email (contains '@' and has chars on both sides).
  if (/^\S+@\S+\.\S+$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  return null;
}

export function extractFirstAddress(input: string | string[] | null | undefined): string | null {
  if (Array.isArray(input)) {
    for (const value of input) {
      const candidate = extractEmailAddress(value);
      if (candidate) return candidate;
    }
    return null;
  }
  return extractEmailAddress(input ?? null);
}
