import { describe, expect, it } from "vitest";

import { stripQuotedReply } from "./strip-quoted";

describe("stripQuotedReply", () => {
  it("keeps body when there is no quoted history", () => {
    expect(stripQuotedReply("Sounds great, thanks!")).toBe("Sounds great, thanks!");
  });

  it('cuts at "On … wrote:" Gmail-style dividers', () => {
    const body = [
      "Yes, I'm interested.",
      "",
      "On Tue, May 9, 2026 at 9:00 AM Jane <jane@example.com> wrote:",
      "> Hello,",
      "> Are you interested?",
    ].join("\n");
    expect(stripQuotedReply(body)).toBe("Yes, I'm interested.");
  });

  it("cuts at Outlook From: header blocks", () => {
    const body = [
      "Following up here.",
      "",
      "From: Jane Doe <jane@example.com>",
      "Sent: Tuesday",
    ].join("\n");
    expect(stripQuotedReply(body)).toBe("Following up here.");
  });

  it('cuts at "----- Original Message -----" dividers', () => {
    const body = ["Got it, thanks.", "", "-----Original Message-----", "Some quoted thing"].join(
      "\n",
    );
    expect(stripQuotedReply(body)).toBe("Got it, thanks.");
  });

  it("cuts at the first run of >-quoted lines after a blank line", () => {
    const body = ["Yes please.", "", "> previous message", "> more quoted"].join("\n");
    expect(stripQuotedReply(body)).toBe("Yes please.");
  });

  it("normalises CRLF before scanning", () => {
    const body = ["Reply text.", "", "On 5/9 at 09:00 J wrote:", "> stuff"].join("\r\n");
    expect(stripQuotedReply(body)).toBe("Reply text.");
  });

  it("returns empty string for null / undefined / empty", () => {
    expect(stripQuotedReply(null)).toBe("");
    expect(stripQuotedReply(undefined)).toBe("");
    expect(stripQuotedReply("")).toBe("");
  });

  it("does not strip when the trigger line is in the middle of a real reply", () => {
    // No body before the divider — likely the sender pasted a quoted history
    // first. Returns empty rather than guessing; the caller can fall back to
    // showing the raw body.
    const body = "On Tue someone wrote:\n> stuff\n\nMy reply down here";
    expect(stripQuotedReply(body)).toBe("");
  });

  it("keeps the earliest trigger when a blank-line quote run appears later", () => {
    // The "On … wrote:" divider appears before the blank-line `>` run, so the
    // cut point must stay at the earlier divider.
    const body = [
      "Reply text.",
      "On Tue, May 12, 2026 at 9:00 AM Jane <jane@example.com> wrote:",
      "> quoted inline",
      "",
      "> quoted later",
    ].join("\n");
    expect(stripQuotedReply(body)).toBe("Reply text.");
  });
});
