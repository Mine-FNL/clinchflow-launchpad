import { createClient } from "./server";

export interface CurrentOrg {
  id: string;
  name: string;
  slug: string;
  role: "owner" | "admin" | "member";
}

/**
 * Returns the org the current user owns or belongs to. New signups always have
 * exactly one (created by the on_auth_user_created trigger). If a user is in
 * multiple orgs we return their owned org first, otherwise the most recently
 * joined one.
 */
export async function getCurrentOrg(): Promise<CurrentOrg | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("organization_members")
    .select("role, organizations(id, name, slug)")
    .eq("user_id", user.id)
    .order("role", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data?.organizations) return null;

  const org = Array.isArray(data.organizations) ? data.organizations[0] : data.organizations;
  if (!org) return null;

  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    role: data.role,
  };
}
