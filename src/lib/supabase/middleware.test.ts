import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { updateSession } from "./middleware";

const { createServerClientMock, getUserMock } = vi.hoisted(() => ({
  createServerClientMock: vi.fn(),
  getUserMock: vi.fn(),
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

interface ServerClientOptions {
  cookies: {
    getAll: () => Array<{ name: string; value: string }>;
    setAll: (cookiesToSet: CookieToSet[]) => void;
  };
}

function makeRequest(path: string, headers?: HeadersInit): NextRequest {
  return new NextRequest(`http://localhost${path}`, { headers });
}

function getOptions(): ServerClientOptions {
  return createServerClientMock.mock.calls[0]?.[2] as ServerClientOptions;
}

describe("updateSession middleware", () => {
  beforeEach(() => {
    getUserMock.mockReset();
    getUserMock.mockResolvedValue({ data: { user: null } });
    createServerClientMock.mockReset();
    createServerClientMock.mockImplementation(() => ({
      auth: { getUser: getUserMock },
    }));
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", SUPABASE_URL);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", ANON_KEY);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("creates the Supabase client with the public env vars and cookie handlers", async () => {
    const response = await updateSession(makeRequest("/"));

    expect(response.status).toBe(200);
    expect(createServerClientMock).toHaveBeenCalledTimes(1);
    const [url, key, options] = createServerClientMock.mock.calls[0] ?? [];
    expect(url).toBe(SUPABASE_URL);
    expect(key).toBe(ANON_KEY);
    expect(Object.keys(options as ServerClientOptions)).toEqual(["cookies"]);
    expect(typeof getOptions().cookies.getAll).toBe("function");
    expect(typeof getOptions().cookies.setAll).toBe("function");
  });

  it("exposes request cookies through getAll", async () => {
    const request = makeRequest("/pricing", {
      cookie: "active_org_id=org-1; sb-refresh-token=refresh-token",
    });

    await updateSession(request);

    expect(getOptions().cookies.getAll()).toEqual([
      { name: "active_org_id", value: "org-1" },
      { name: "sb-refresh-token", value: "refresh-token" },
    ]);
  });

  it("setAll updates the request cookies and stamps them onto the outgoing response", async () => {
    let capturedOptions: ServerClientOptions | undefined;
    createServerClientMock.mockImplementation(
      (_url: string, _key: string, options: ServerClientOptions) => {
        capturedOptions = options;
        return { auth: { getUser: getUserMock } };
      },
    );
    getUserMock.mockImplementation(async () => {
      capturedOptions?.cookies.setAll([
        {
          name: "sb-access-token",
          value: "new-access",
          options: { path: "/", httpOnly: true },
        },
        { name: "sb-refresh-token", value: "new-refresh", options: { path: "/" } },
      ]);
      return { data: { user: { id: "user-1" } } };
    });
    const request = makeRequest("/dashboard", { cookie: "sb-access-token=stale-access" });

    const response = await updateSession(request);

    expect(request.cookies.get("sb-access-token")?.value).toBe("new-access");
    expect(request.cookies.get("sb-refresh-token")?.value).toBe("new-refresh");
    expect(response.status).toBe(200);
    expect(response.cookies.get("sb-access-token")?.value).toBe("new-access");
    expect(response.cookies.get("sb-refresh-token")?.value).toBe("new-refresh");
    expect(response.headers.get("set-cookie")).toContain("sb-access-token=new-access");
  });

  it("redirects unauthenticated users away from /dashboard to /login with a next param", async () => {
    const request = makeRequest("/dashboard/campaigns");

    const response = await updateSession(request);

    expect(response.status).toBe(307);
    const location = response.headers.get("location");
    expect(location).toBe("http://localhost/login?next=%2Fdashboard%2Fcampaigns");
  });

  it("preserves existing query params when redirecting to /login", async () => {
    const request = makeRequest("/dashboard?tab=settings");

    const response = await updateSession(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/login?tab=settings&next=%2Fdashboard",
    );
  });

  it("lets unauthenticated users through to public routes", async () => {
    const response = await updateSession(makeRequest("/pricing"));

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("redirects authenticated users from /login and /signup to /dashboard with no query", async () => {
    getUserMock.mockResolvedValue({ data: { user: { id: "user-1" } } });

    const loginResponse = await updateSession(makeRequest("/login?next=%2Fdashboard%2Fsettings"));
    expect(loginResponse.status).toBe(307);
    expect(loginResponse.headers.get("location")).toBe("http://localhost/dashboard");

    const signupResponse = await updateSession(makeRequest("/signup"));
    expect(signupResponse.status).toBe(307);
    expect(signupResponse.headers.get("location")).toBe("http://localhost/dashboard");
  });

  it("lets authenticated users through to protected routes", async () => {
    getUserMock.mockResolvedValue({ data: { user: { id: "user-1" } } });

    const response = await updateSession(makeRequest("/dashboard"));

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("forwards the CSP nonce on the response only when provided", async () => {
    const withNonce = await updateSession(makeRequest("/pricing"), undefined, "nonce-abc");
    expect(withNonce.headers.get("x-csp-nonce")).toBe("nonce-abc");

    const withoutNonce = await updateSession(makeRequest("/pricing"));
    expect(withoutNonce.headers.get("x-csp-nonce")).toBeNull();
  });

  it("uses forwardedHeaders instead of request.headers when supplied", async () => {
    const request = makeRequest("/pricing", { "x-custom": "from-request" });
    const forwardedHeaders = new Headers({
      "x-csp-nonce": "forwarded-nonce",
      "x-custom": "from-proxy",
    });

    const forwarded = await updateSession(request, forwardedHeaders, "forwarded-nonce");

    expect(forwarded.headers.get("x-middleware-request-x-custom")).toBe("from-proxy");
    expect(forwarded.headers.get("x-middleware-request-x-csp-nonce")).toBe("forwarded-nonce");
    expect(forwarded.headers.get("x-csp-nonce")).toBe("forwarded-nonce");
  });

  it("falls back to request.headers when forwardedHeaders is not supplied", async () => {
    const request = makeRequest("/pricing", { "x-custom": "from-request" });

    const response = await updateSession(request);

    expect(response.headers.get("x-middleware-request-x-custom")).toBe("from-request");
  });

  it("rejects with a clear error when the Supabase URL is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    await expect(updateSession(makeRequest("/dashboard"))).rejects.toThrow(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL/,
    );
    expect(createServerClientMock).not.toHaveBeenCalled();
  });
});
