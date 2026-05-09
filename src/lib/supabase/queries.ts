import { cookies } from "next/headers";

import { createClient } from "./server";

export interface CurrentOrg {
  id: string;
  name: string;
  slug: string;
  role: "owner" | "admin" | "member";
}

export interface MembershipSummary {
  id: string;
  name: string;
  slug: string;
  role: "owner" | "admin" | "member";
}

const ACTIVE_ORG_COOKIE = "active_org_id";

export async function listMemberships(): Promise<MembershipSummary[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("organization_members")
    .select("role, organizations(id, name, slug)")
    .eq("user_id", user.id)
    .order("role", { ascending: true })
    .order("created_at", { ascending: false });

  if (!data) return [];

  const memberships: MembershipSummary[] = [];
  for (const row of data) {
    const orgRaw = (row as { organizations?: unknown }).organizations;
    const org = Array.isArray(orgRaw)
      ? (orgRaw[0] as { id?: string; name?: string; slug?: string } | undefined)
      : (orgRaw as { id?: string; name?: string; slug?: string } | null);
    if (!org?.id || !org.name || !org.slug) continue;
    memberships.push({
      id: org.id,
      name: org.name,
      slug: org.slug,
      role: (row as { role: MembershipSummary["role"] }).role,
    });
  }
  return memberships;
}

/**
 * Returns the org the current user is acting on. Honors the `active_org_id`
 * cookie if it points at a workspace they belong to; otherwise falls back to
 * the first membership ordered by role (owner first) then created_at desc.
 */
export async function getCurrentOrg(): Promise<CurrentOrg | null> {
  const memberships = await listMemberships();
  if (memberships.length === 0) return null;

  const cookieStore = await cookies();
  const preferredId = cookieStore.get(ACTIVE_ORG_COOKIE)?.value;
  const preferred = preferredId
    ? memberships.find((membership) => membership.id === preferredId)
    : undefined;
  const chosen = preferred ?? memberships[0];

  return {
    id: chosen.id,
    name: chosen.name,
    slug: chosen.slug,
    role: chosen.role,
  };
}

export const ACTIVE_ORG_COOKIE_NAME = ACTIVE_ORG_COOKIE;
