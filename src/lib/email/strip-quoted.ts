// Strip the quoted-history tail from an inbound email body so the inbox shows
// what the sender actually wrote. Different mail clients format the divider
// differently; we cover the common ones (Gmail/Outlook "On <date>, <name>
// wrote:", Apple's "Begin forwarded message", "Original Message" rules,
// "----- Reply Above This Line -----", and lines starting with `>` after a
// blank line).
//
// This is a heuristic — we won't catch every variation. The goal is to keep
// the rendered reply readable, not to perfectly strip every byte of history.

const TRIGGER_PATTERNS: RegExp[] = [
  // Gmail / most modern clients.
  /^On .{1,200} wrote:\s*$/im,
  // Outlook (English UI).
  /^From: .{1,200}$/im,
  // "Sent: Tuesday, May 9, 2026 ..." line preceded by blank.
  /^-{2,}\s*Original Message\s*-{2,}/im,
  // Apple Mail.
  /^Begin forwarded message:/im,
  // Generic divider some templates inject.
  /^-{2,}\s*Reply (Above|Below) This Line\s*-{2,}/im,
];

export function stripQuotedReply(body: string | null | undefined): string {
  if (!body) return "";
  const text = body.replace(/\r\n/g, "\n");
  let earliest = text.length;

  for (const pattern of TRIGGER_PATTERNS) {
    const match = pattern.exec(text);
    if (match && typeof match.index === "number" && match.index < earliest) {
      earliest = match.index;
    }
  }

  // Also detect a run of `>`-prefixed quoted lines preceded by a blank line —
  // the "old-school" quoting style used by IMAP forwards and plain text
  // clients. Scan line-by-line.
  const lines = text.split("\n");
  let cursor = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (i > 0 && lines[i].startsWith(">") && lines[i - 1].trim() === "") {
      // Use the index of the blank line as the cut point; the divider IS
      // the blank line plus the quote run.
      let priorIndex = 0;
      for (let j = 0; j < i - 1; j += 1) {
        priorIndex += lines[j].length + 1;
      }
      if (priorIndex < earliest) earliest = priorIndex;
      break;
    }
    cursor += lines[i].length + 1;
  }
  void cursor;

  return text.slice(0, earliest).trimEnd();
}
