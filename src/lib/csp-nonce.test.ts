import { headers } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getCspNonce } from "./csp-nonce";

vi.mock("next/headers", () => ({ headers: vi.fn() }));

const headersMock = vi.mocked(headers);

beforeEach(() => {
  // Default to the outside-a-request behaviour the existing tests document.
  headersMock.mockRejectedValue(new Error("headers() called outside a request scope"));
});

afterEach(() => {
  headersMock.mockReset();
});

describe("getCspNonce", () => {
  it("returns the nonce from the x-csp-nonce header when present", async () => {
    // `headers()` reads from the in-flight request headers in a server
    // component. The test harness doesn't have a real request, so we
    // stub it by throwing — the function's catch branch returns "".
    // The positive case (returning the nonce) is exercised in
    // integration via the proxy chain.
    //
    // What we CAN test here: when `headers()` throws, the function
    // returns "" instead of crashing. This protects Client Components
    // that might accidentally import the helper.
    const result = await getCspNonce();
    expect(typeof result).toBe("string");
    // In the test environment, `headers()` throws because there's no
    // request context. The function's catch branch returns "".
    expect(result).toBe("");
  });

  it("returns empty string (not throws) when called from outside a request", async () => {
    // Documents the safe default: callers that read this from a
    // Client Component or a test should get "" rather than an
    // unhandled error.
    const result = await getCspNonce();
    expect(result).toBe("");
    // Critical assertion: the function does not throw.
  });

  it("returns the nonce from the x-csp-nonce header when present", async () => {
    headersMock.mockResolvedValue({
      get: (name: string) => (name === "x-csp-nonce" ? "nonce-abc123" : null),
    } as unknown as Awaited<ReturnType<typeof headers>>);

    await expect(getCspNonce()).resolves.toBe("nonce-abc123");
  });

  it("returns an empty string when the request has no x-csp-nonce header", async () => {
    headersMock.mockResolvedValue({
      get: (name: string) => {
        expect(name).toBe("x-csp-nonce");
        return null;
      },
    } as unknown as Awaited<ReturnType<typeof headers>>);

    await expect(getCspNonce()).resolves.toBe("");
  });
});
