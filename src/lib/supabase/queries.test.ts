import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ACTIVE_ORG_COOKIE_NAME, getCurrentOrg, listMemberships } from "./queries";

const { cookiesMock, createClientMock } = vi.hoisted(() => ({
  cookiesMock: vi.fn(),
  createClientMock: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: cookiesMock,
}));

vi.mock("./server", () => ({
  createClient: createClientMock,
}));

interface MembershipRow {
  role: "owner" | "admin" | "member";
  organizations?: unknown;
}

interface QueryResult {
  data: MembershipRow[] | null;
  error: { message: string } | null;
}

class FakeQueryBuilder implements PromiseLike<QueryResult> {
  readonly select = vi.fn((_columns: string) => this);
  readonly eq = vi.fn((_column: string, _value: unknown) => this);
  readonly order = vi.fn((_column: string, _options?: { ascending?: boolean }) => this);

  constructor(private readonly result: QueryResult) {}

  then<TResult1 = QueryResult, TResult2 = never>(
    onfulfilled?: ((value: QueryResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return Promise.resolve(this.result).then(onfulfilled, onrejected);
  }
}

function mockSession(options: { user: { id: string } | null; result?: QueryResult }) {
  const builder = new FakeQueryBuilder(options.result ?? { data: [], error: null });
  const from = vi.fn((_table: string) => builder);
  const getUser = vi.fn(async () => ({ data: { user: options.user } }));
  createClientMock.mockResolvedValue({ auth: { getUser }, from });
  return { builder, from, getUser };
}

function mockActiveOrgCookie(value?: string) {
  const get = vi.fn((name: string) => {
    if (name === ACTIVE_ORG_COOKIE_NAME && value !== undefined) {
      return { name, value };
    }
    return undefined;
  });
  cookiesMock.mockResolvedValue({ get });
  return get;
}

const ACME_ROW: MembershipRow = {
  role: "owner",
  organizations: { id: "org-1", name: "Acme", slug: "acme" },
};

const BETA_ROW: MembershipRow = {
  role: "member",
  organizations: { id: "org-2", name: "Beta", slug: "beta" },
};

describe("listMemberships", () => {
  beforeEach(() => {
    createClientMock.mockReset();
    cookiesMock.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns an empty list without querying when there is no authenticated user", async () => {
    const { from, getUser } = mockSession({ user: null });

    await expect(listMemberships()).resolves.toEqual([]);
    expect(getUser).toHaveBeenCalledTimes(1);
    expect(from).not.toHaveBeenCalled();
  });

  it("queries organization_members scoped to the user, ordered by role then newest first", async () => {
    const { builder, from } = mockSession({ user: { id: "user-42" } });

    await expect(listMemberships()).resolves.toEqual([]);

    expect(from).toHaveBeenCalledWith("organization_members");
    expect(builder.select).toHaveBeenCalledWith("role, organizations(id, name, slug)");
    expect(builder.eq).toHaveBeenCalledWith("user_id", "user-42");
    const orderColumns = builder.order.mock.calls.map(([column]) => column);
    expect(orderColumns).toEqual(["role", "created_at"]);
    expect(builder.order).toHaveBeenNthCalledWith(2, "created_at", { ascending: false });
  });

  it("maps rows with a nested organization object into MembershipSummary", async () => {
    mockSession({
      user: { id: "user-1" },
      result: { data: [ACME_ROW, BETA_ROW], error: null },
    });

    await expect(listMemberships()).resolves.toEqual([
      { id: "org-1", name: "Acme", slug: "acme", role: "owner" },
      { id: "org-2", name: "Beta", slug: "beta", role: "member" },
    ]);
  });

  it("accepts the array join shape and uses the first organization", async () => {
    mockSession({
      user: { id: "user-1" },
      result: {
        data: [
          {
            role: "admin",
            organizations: [
              { id: "org-3", name: "Gamma", slug: "gamma" },
              { id: "org-4", name: "Delta", slug: "delta" },
            ],
          },
        ],
        error: null,
      },
    });

    await expect(listMemberships()).resolves.toEqual([
      { id: "org-3", name: "Gamma", slug: "gamma", role: "admin" },
    ]);
  });

  it("skips rows whose organization is missing, empty, or incomplete", async () => {
    mockSession({
      user: { id: "user-1" },
      result: {
        data: [
          { role: "owner", organizations: null },
          { role: "admin", organizations: [] },
          { role: "member", organizations: { id: "org-5", name: "", slug: "delta" } },
          { role: "member", organizations: { id: "org-6", name: "Epsilon" } },
          { role: "owner", organizations: { name: "No Id", slug: "no-id" } },
          { role: "owner", organizations: { id: "org-7", name: "Zeta", slug: "zeta" } },
        ],
        error: null,
      },
    });

    await expect(listMemberships()).resolves.toEqual([
      { id: "org-7", name: "Zeta", slug: "zeta", role: "owner" },
    ]);
  });

  it("returns an empty list when Supabase responds with a null data payload", async () => {
    mockSession({
      user: { id: "user-1" },
      result: { data: null, error: { message: "database unavailable" } },
    });

    await expect(listMemberships()).resolves.toEqual([]);
  });
});

describe("getCurrentOrg", () => {
  beforeEach(() => {
    createClientMock.mockReset();
    cookiesMock.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("exports the active org cookie name used by callers", () => {
    expect(ACTIVE_ORG_COOKIE_NAME).toBe("active_org_id");
  });

  it("returns null when the user has no memberships and does not read cookies", async () => {
    mockSession({ user: null });

    await expect(getCurrentOrg()).resolves.toBeNull();
    expect(cookiesMock).not.toHaveBeenCalled();
  });

  it("falls back to the first membership when no active_org_id cookie is set", async () => {
    mockSession({
      user: { id: "user-1" },
      result: { data: [ACME_ROW, BETA_ROW], error: null },
    });
    const getCookie = mockActiveOrgCookie();

    await expect(getCurrentOrg()).resolves.toEqual({
      id: "org-1",
      name: "Acme",
      slug: "acme",
      role: "owner",
    });
    expect(getCookie).toHaveBeenCalledWith("active_org_id");
  });

  it("honors active_org_id when it points at one of the user's memberships", async () => {
    mockSession({
      user: { id: "user-1" },
      result: { data: [ACME_ROW, BETA_ROW], error: null },
    });
    mockActiveOrgCookie("org-2");

    await expect(getCurrentOrg()).resolves.toEqual({
      id: "org-2",
      name: "Beta",
      slug: "beta",
      role: "member",
    });
  });

  it("ignores an active_org_id cookie that does not match any membership", async () => {
    mockSession({
      user: { id: "user-1" },
      result: { data: [ACME_ROW, BETA_ROW], error: null },
    });
    mockActiveOrgCookie("org-not-mine");

    await expect(getCurrentOrg()).resolves.toEqual({
      id: "org-1",
      name: "Acme",
      slug: "acme",
      role: "owner",
    });
  });

  it("returns null when the membership query returns no rows", async () => {
    mockSession({
      user: { id: "user-1" },
      result: { data: [], error: null },
    });

    await expect(getCurrentOrg()).resolves.toBeNull();
    expect(cookiesMock).not.toHaveBeenCalled();
  });
});
