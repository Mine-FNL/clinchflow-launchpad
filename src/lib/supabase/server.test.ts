import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createClient } from "./server";

const { cookiesMock, createServerClientMock } = vi.hoisted(() => ({
  cookiesMock: vi.fn(),
  createServerClientMock: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: cookiesMock,
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: createServerClientMock,
}));

const SUPABASE_URL = "https://unit-test.supabase.co";
const ANON_KEY = "anon-key";

interface CookieToSet {
  name: string;
  value: string;
  options?: Record<string, unknown>;
}

interface CookieStore {
  getAll: () => Array<{ name: string; value: string }>;
  set: (name: string, value: string, options?: Record<string, unknown>) => void;
}

interface ServerClientOptions {
  cookies: {
    getAll: () => Array<{ name: string; value: string }>;
    setAll: (cookiesToSet: CookieToSet[]) => void;
  };
}

function makeCookieStore() {
  const cookieStore: CookieStore = {
    getAll: vi.fn(() => [
      { name: "sb-access-token", value: "access-token" },
      { name: "sb-refresh-token", value: "refresh-token" },
    ]),
    set: vi.fn(),
  };
  return cookieStore;
}

function getOptions(): ServerClientOptions {
  return createServerClientMock.mock.calls[0]?.[2] as ServerClientOptions;
}

describe("server createClient", () => {
  let cookieStore: CookieStore;

  beforeEach(() => {
    cookieStore = makeCookieStore();
    cookiesMock.mockReset();
    cookiesMock.mockResolvedValue(cookieStore);
    createServerClientMock.mockReset();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", SUPABASE_URL);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", ANON_KEY);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("creates a server client with the public URL/anon key and awaits next/headers cookies", async () => {
    const client = { id: "server-client" };
    createServerClientMock.mockReturnValue(client);

    const result = await createClient();

    expect(result).toBe(client);
    expect(cookiesMock).toHaveBeenCalledTimes(1);
    expect(createServerClientMock).toHaveBeenCalledTimes(1);
    const [url, key, options] = createServerClientMock.mock.calls[0] ?? [];
    expect(url).toBe(SUPABASE_URL);
    expect(key).toBe(ANON_KEY);
    expect(Object.keys(options as ServerClientOptions)).toEqual(["cookies"]);
  });

  it("delegates getAll to the Next.js cookie store", async () => {
    await createClient();

    const options = getOptions();
    const cookies = options.cookies.getAll();

    expect(cookieStore.getAll).toHaveBeenCalledTimes(1);
    expect(cookies).toEqual([
      { name: "sb-access-token", value: "access-token" },
      { name: "sb-refresh-token", value: "refresh-token" },
    ]);
  });

  it("writes every cookie from setAll into the Next.js cookie store with its options", async () => {
    await createClient();

    const options = getOptions();
    options.cookies.setAll([
      { name: "sb-access-token", value: "new-access", options: { path: "/", httpOnly: true } },
      { name: "sb-refresh-token", value: "new-refresh" },
    ]);

    expect(cookieStore.set).toHaveBeenCalledTimes(2);
    expect(cookieStore.set).toHaveBeenNthCalledWith(1, "sb-access-token", "new-access", {
      path: "/",
      httpOnly: true,
    });
    expect(cookieStore.set).toHaveBeenNthCalledWith(
      2,
      "sb-refresh-token",
      "new-refresh",
      undefined,
    );
  });

  it("swallows errors when the cookie store is read-only (Server Components)", async () => {
    cookieStore.set = vi.fn(() => {
      throw new Error("Cookies can only be modified in a Server Action or Route Handler");
    });
    await createClient();

    const options = getOptions();

    expect(() =>
      options.cookies.setAll([{ name: "sb-access-token", value: "new-access" }]),
    ).not.toThrow();
  });

  it("rejects with a clear error when the URL is missing and never calls createServerClient", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    await expect(createClient()).rejects.toThrow(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL/,
    );
    expect(createServerClientMock).not.toHaveBeenCalled();
  });

  it("rejects with a clear error when the anon key is missing and never calls createServerClient", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");

    await expect(createClient()).rejects.toThrow(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY/,
    );
    expect(createServerClientMock).not.toHaveBeenCalled();
  });
});
