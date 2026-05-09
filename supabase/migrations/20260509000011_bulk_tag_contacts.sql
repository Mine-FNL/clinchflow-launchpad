-- Append a set of tags to many contacts in one round-trip. PostgREST can't
-- express `tags = array(distinct unnest(tags || $new))` in an update, so we
-- expose this as a security-definer RPC. Caller must be a member of the org;
-- only contacts belonging to that org are touched.

create or replace function public.bulk_add_tags(
  p_org uuid,
  p_ids uuid[],
  p_tags text[]
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  affected integer;
begin
  if not public.is_org_member(p_org) then
    raise exception 'forbidden';
  end if;

  update public.contacts
  set tags = (
    select coalesce(array_agg(distinct t order by t), '{}'::text[])
    from unnest(coalesce(tags, '{}'::text[]) || p_tags) as t
    where t is not null and t <> ''
  )
  where organization_id = p_org
    and id = any(p_ids);

  get diagnostics affected = row_count;
  return affected;
end;
$$;
