import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createClient } from "./client";

const { createBrowserClientMock } = vi.hoisted(() => ({
  createBrowserClientMock: vi.fn(),
}));

vi.mock("@supabase/ssr", () => ({
  createBrowserClient: createBrowserClientMock,
}));

const SUPABASE_URL = "https://unit-test.supabase.co";
const ANON_KEY = "anon-key";

describe("browser createClient", () => {
  beforeEach(() => {
    createBrowserClientMock.mockReset();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", SUPABASE_URL);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", ANON_KEY);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("creates a browser client with the public URL and anon key and no server options", () => {
    const client = { id: "browser-client" };
    createBrowserClientMock.mockReturnValue(client);

    const result = createClient();

    expect(result).toBe(client);
    expect(createBrowserClientMock).toHaveBeenCalledTimes(1);
    expect(createBrowserClientMock).toHaveBeenCalledWith(SUPABASE_URL, ANON_KEY);
    expect(createBrowserClientMock.mock.calls[0]).toHaveLength(2);
  });

  it("does not require the service role key", () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");

    expect(() => createClient()).not.toThrow();
    expect(createBrowserClientMock).toHaveBeenCalledWith(SUPABASE_URL, ANON_KEY);
  });

  it("throws a clear error and does not create a client when the URL is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    expect(() => createClient()).toThrow(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL/,
    );
    expect(createBrowserClientMock).not.toHaveBeenCalled();
  });

  it("throws a clear error and does not create a client when the anon key is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");

    expect(() => createClient()).toThrow(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY/,
    );
    expect(createBrowserClientMock).not.toHaveBeenCalled();
  });
});
