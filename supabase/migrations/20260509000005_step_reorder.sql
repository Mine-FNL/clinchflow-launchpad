-- Atomic swap helpers for ordered step lists.
--
-- The campaign_steps and onboarding_steps tables both have a
-- (parent_id, step_order) unique constraint. Swapping two adjacent steps
-- requires a transaction so the constraint isn't violated mid-swap. The
-- Supabase JS client doesn't expose transactions, so we wrap the swap in
-- a security-definer function and gate it on org membership.

create or replace function public.swap_campaign_steps(
  p_step_a uuid,
  p_step_b uuid
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  rec_a record;
  rec_b record;
  campaign_org uuid;
begin
  if p_step_a = p_step_b then
    return;
  end if;

  select id, campaign_id, step_order into rec_a from public.campaign_steps where id = p_step_a;
  select id, campaign_id, step_order into rec_b from public.campaign_steps where id = p_step_b;

  if rec_a is null or rec_b is null then
    raise exception 'step_not_found';
  end if;
  if rec_a.campaign_id <> rec_b.campaign_id then
    raise exception 'steps_in_different_campaigns';
  end if;

  select organization_id into campaign_org
    from public.campaigns where id = rec_a.campaign_id;
  if campaign_org is null or not public.is_org_member(campaign_org) then
    raise exception 'forbidden';
  end if;

  -- Two-phase swap to avoid the (campaign_id, step_order) unique violation.
  update public.campaign_steps set step_order = -1 where id = rec_a.id;
  update public.campaign_steps set step_order = rec_a.step_order where id = rec_b.id;
  update public.campaign_steps set step_order = rec_b.step_order where id = rec_a.id;
end;
$$;

create or replace function public.swap_onboarding_steps(
  p_step_a uuid,
  p_step_b uuid
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  rec_a record;
  rec_b record;
  flow_org uuid;
begin
  if p_step_a = p_step_b then
    return;
  end if;

  select id, flow_id, step_order into rec_a from public.onboarding_steps where id = p_step_a;
  select id, flow_id, step_order into rec_b from public.onboarding_steps where id = p_step_b;

  if rec_a is null or rec_b is null then
    raise exception 'step_not_found';
  end if;
  if rec_a.flow_id <> rec_b.flow_id then
    raise exception 'steps_in_different_flows';
  end if;

  select organization_id into flow_org
    from public.onboarding_flows where id = rec_a.flow_id;
  if flow_org is null or not public.is_org_member(flow_org) then
    raise exception 'forbidden';
  end if;

  update public.onboarding_steps set step_order = -1 where id = rec_a.id;
  update public.onboarding_steps set step_order = rec_a.step_order where id = rec_b.id;
  update public.onboarding_steps set step_order = rec_b.step_order where id = rec_a.id;
end;
$$;
