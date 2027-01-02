import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAdminClient } from "./admin";

const { createClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: createClientMock,
}));

const SUPABASE_URL = "https://unit-test.supabase.co";
const SERVICE_ROLE_KEY = "service-role-key";

describe("createAdminClient", () => {
  beforeEach(() => {
    createClientMock.mockReset();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", SUPABASE_URL);
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", SERVICE_ROLE_KEY);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("creates a client with the service role key and session persistence disabled", () => {
    const client = { id: "admin-client" };
    createClientMock.mockReturnValue(client);

    const result = createAdminClient();

    expect(result).toBe(client);
    expect(createClientMock).toHaveBeenCalledTimes(1);
    expect(createClientMock).toHaveBeenCalledWith(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  });

  it("uses the service role key rather than the anon key", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");

    createAdminClient();

    const [url, key] = createClientMock.mock.calls[0] ?? [];
    expect(url).toBe(SUPABASE_URL);
    expect(key).toBe(SERVICE_ROLE_KEY);
    expect(key).not.toBe("anon-key");
  });

  it("throws a clear error and does not construct a client when the URL is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    expect(() => createAdminClient()).toThrow(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL/,
    );
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it("throws a clear error and does not construct a client when the service role key is missing", () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");

    expect(() => createAdminClient()).toThrow(
      /Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY/,
    );
    expect(createClientMock).not.toHaveBeenCalled();
  });
});
