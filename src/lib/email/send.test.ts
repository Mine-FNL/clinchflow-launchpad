import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { __testFormatFromHeader, sendEmail } from "./send";

afterEach(() => {
  vi.restoreAllMocks();
  // Clear env vars the tests set
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  delete process.env.RESEND_FROM_NAME;
});

describe("formatFromHeader — RFC 5322 quoted-string escaping", () => {
  it("returns bare email when name is null", () => {
    expect(__testFormatFromHeader("hello@example.com", null)).toBe("hello@example.com");
  });

  it("returns Name <email> for simple names that need no quoting", () => {
    expect(__testFormatFromHeader("hello@example.com", "Acme")).toBe("Acme <hello@example.com>");
  });

  it("quotes names containing commas (RFC 5322 display-name delimiter)", () => {
    expect(__testFormatFromHeader("hello@example.com", "Acme, Inc.")).toBe(
      '"Acme, Inc." <hello@example.com>',
    );
  });

  it("quotes names containing semicolons", () => {
    expect(__testFormatFromHeader("hello@example.com", "Acme; Group")).toBe(
      '"Acme; Group" <hello@example.com>',
    );
  });

  it("quotes names containing angle brackets", () => {
    expect(__testFormatFromHeader("hello@example.com", "Weird <name>")).toBe(
      '"Weird <name>" <hello@example.com>',
    );
  });

  it("escapes embedded double quotes with a backslash", () => {
    expect(__testFormatFromHeader("hello@example.com", `Bob "The Builder" Smith`)).toBe(
      '"Bob \\"The Builder\\" Smith" <hello@example.com>',
    );
  });

  it("escapes embedded backslashes first, then double quotes", () => {
    // A literal backslash in the name must become \\ (two backslashes) in
    // the quoted string, before any quote-escaping happens. The original
    // code didn't do this — a backslash in the name would have produced
    // an invalid quoted string.
    expect(__testFormatFromHeader("hello@example.com", `Acme\\Group`)).toBe(
      '"Acme\\\\Group" <hello@example.com>',
    );
  });

  it("handles backslash followed by quote (must escape both)", () => {
    // The character sequence \" in a name must become \\\" in the
    // quoted string — backslash escaped, then quote escaped.
    expect(__testFormatFromHeader("hello@example.com", `Bob\\"Builder`)).toBe(
      '"Bob\\\\\\"Builder" <hello@example.com>',
    );
  });

  it("quotes names containing @ (defensive — usually wrong but possible)", () => {
    expect(__testFormatFromHeader("hello@example.com", "Weird @ Name")).toBe(
      '"Weird @ Name" <hello@example.com>',
    );
  });
});

describe("sendEmail — provider not configured", () => {
  it("returns error code when RESEND_API_KEY is missing", async () => {
    process.env.RESEND_FROM_EMAIL = "hello@example.com";
    // No RESEND_API_KEY
    const result = await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>test</p>",
    });
    expect(result.ok).toBe(false);
    expect(result.error).toBe("email_provider_not_configured");
  });

  it("returns error code when RESEND_FROM_EMAIL is missing", async () => {
    process.env.RESEND_API_KEY = "re_test";
    // No RESEND_FROM_EMAIL
    const result = await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>test</p>",
    });
    expect(result.ok).toBe(false);
    expect(result.error).toBe("email_provider_not_configured");
  });

  it("does not throw when provider is not configured (safe default)", async () => {
    // The console.warn is expected; we suppress it to keep test output clean.
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    delete process.env.RESEND_API_KEY;
    delete process.env.RESEND_FROM_EMAIL;

    const result = await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>test</p>",
    });
    expect(result.ok).toBe(false);
    expect(warnSpy).toHaveBeenCalled();
  });
});

describe("sendEmail — Resend API response handling", () => {
  beforeEach(() => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.RESEND_FROM_EMAIL = "hello@bd-ai.app";
  });

  it("returns ok + externalId on a 2xx response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: "abc-123" }),
      text: async () => "",
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>test</p>",
    });
    expect(result.ok).toBe(true);
    expect(result.externalId).toBe("abc-123");
  });

  it("returns error with Resend status code on 4xx response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      text: async () => JSON.stringify({ message: "Invalid email" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendEmail({
      to: "invalid",
      subject: "Test",
      html: "<p>test</p>",
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("resend_422");
    expect(result.error).toContain("Invalid email");
  });

  it("returns error on 5xx response without throwing", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => "internal error",
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>test</p>",
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("resend_500");
  });

  it("returns error on fetch network failure (no throw)", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("ECONNREFUSED"));
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>test</p>",
    });
    expect(result.ok).toBe(false);
    expect(result.error).toBe("ECONNREFUSED");
  });

  it("returns unknown_error when fetch rejects with a non-Error value", async () => {
    const fetchMock = vi.fn().mockRejectedValue("socket hang up");
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>test</p>",
    });
    expect(result.ok).toBe(false);
    expect(result.error).toBe("unknown_error");
  });

  it("uses email.fromName when provided (overrides env RESEND_FROM_NAME)", async () => {
    process.env.RESEND_FROM_NAME = "Default Brand";
    let capturedBody: string | undefined;
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      capturedBody = init?.body as string;
      return { ok: true, status: 200, json: async () => ({ id: "x" }) };
    });
    vi.stubGlobal("fetch", fetchMock);

    await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>t</p>",
      fromName: "Custom Brand",
    });
    const parsed = JSON.parse(capturedBody!);
    expect(parsed.from).toBe("Custom Brand <hello@bd-ai.app>");
  });

  it("falls back to env RESEND_FROM_NAME when no fromName on the email", async () => {
    process.env.RESEND_FROM_NAME = "Env Brand";
    let capturedBody: string | undefined;
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      capturedBody = init?.body as string;
      return { ok: true, status: 200, json: async () => ({ id: "x" }) };
    });
    vi.stubGlobal("fetch", fetchMock);

    await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>t</p>",
    });
    const parsed = JSON.parse(capturedBody!);
    expect(parsed.from).toBe("Env Brand <hello@bd-ai.app>");
  });

  it("falls back to bare email when no fromName anywhere", async () => {
    let capturedBody: string | undefined;
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      capturedBody = init?.body as string;
      return { ok: true, status: 200, json: async () => ({ id: "x" }) };
    });
    vi.stubGlobal("fetch", fetchMock);

    await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>t</p>",
    });
    const parsed = JSON.parse(capturedBody!);
    expect(parsed.from).toBe("hello@bd-ai.app");
  });

  it("converts tags object to the API's array format", async () => {
    let capturedBody: string | undefined;
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      capturedBody = init?.body as string;
      return { ok: true, status: 200, json: async () => ({ id: "x" }) };
    });
    vi.stubGlobal("fetch", fetchMock);

    await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>t</p>",
      tags: { campaign_id: "c1", contact_id: "u1" },
    });
    const parsed = JSON.parse(capturedBody!);
    expect(parsed.tags).toEqual([
      { name: "campaign_id", value: "c1" },
      { name: "contact_id", value: "u1" },
    ]);
  });

  it("omits the tags field when no tags are provided", async () => {
    let capturedBody: string | undefined;
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      capturedBody = init?.body as string;
      return { ok: true, status: 200, json: async () => ({ id: "x" }) };
    });
    vi.stubGlobal("fetch", fetchMock);

    await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>t</p>",
    });
    const parsed = JSON.parse(capturedBody!);
    expect(parsed.tags).toBeUndefined();
  });

  it("uses Bearer auth with the API key", async () => {
    let capturedHeaders: Record<string, string> | undefined;
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      capturedHeaders = init?.headers as Record<string, string>;
      return { ok: true, status: 200, json: async () => ({ id: "x" }) };
    });
    vi.stubGlobal("fetch", fetchMock);

    await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>t</p>",
    });
    expect(capturedHeaders!["Authorization"]).toBe("Bearer re_test");
  });
});
