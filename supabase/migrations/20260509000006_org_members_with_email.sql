-- Settings page wants to display teammate emails (not raw UUIDs).
-- auth.users isn't readable via RLS from the application client, so we
-- expose a security-definer function that returns the joined view but only
-- when the caller is a member of the requested org.

create or replace function public.list_org_members(p_org uuid)
returns table (
  user_id uuid,
  email text,
  role org_role,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_org_member(p_org) then
    raise exception 'forbidden';
  end if;

  return query
  select
    m.user_id,
    u.email::text as email,
    m.role,
    m.created_at
  from public.organization_members m
  join auth.users u on u.id = m.user_id
  where m.organization_id = p_org
  order by m.created_at asc;
end;
$$;
