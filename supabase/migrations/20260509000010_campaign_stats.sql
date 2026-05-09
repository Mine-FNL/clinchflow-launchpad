-- Per-campaign sent / reply counts surfaced on the campaigns index so the
-- founder can see which sequence is getting traction without clicking each
-- one. Cheap aggregate over public.messages, gated by is_org_member so a
-- caller can't ask for stats from another workspace.

create or replace function public.list_campaign_stats(p_org uuid)
returns table (
  campaign_id uuid,
  sent_count bigint,
  reply_count bigint
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_org_member(p_org) then
    raise exception 'forbidden';
  end if;

  return query
  select
    m.campaign_id,
    count(*) filter (where m.direction = 'outbound' and m.status = 'sent')::bigint as sent_count,
    count(*) filter (where m.direction = 'inbound')::bigint as reply_count
  from public.messages m
  where m.organization_id = p_org
    and m.campaign_id is not null
  group by m.campaign_id;
end;
$$;
