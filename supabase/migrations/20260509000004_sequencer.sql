-- Multi-step campaign sequencer.
--
-- A cron job (Vercel cron hitting /api/cron/sequencer) wakes up every few
-- minutes and processes enrollments whose next_send_at has passed. Each tick
-- advances current_step, sends the rendered step, and schedules the next
-- step's send time using campaign_steps.delay_hours.
--
-- Reply / bounce / unsubscribe events from the existing email_events trigger
-- pause that contact's enrollments so we don't keep emailing someone who
-- replied or opted out.

alter table public.campaign_enrollments
  add column if not exists next_send_at timestamptz,
  add column if not exists paused_at timestamptz,
  add column if not exists last_error text;

-- Partial index over enrollments that are eligible for the sequencer.
create index if not exists campaign_enrollments_due_idx
  on public.campaign_enrollments (next_send_at)
  where completed_at is null
    and unsubscribed_at is null
    and paused_at is null;

-- When an inbound event (reply / bounce / complaint / unsubscribe) lands, pause
-- that contact's enrollments in any active campaign. We re-create the
-- apply_email_event function so it now also updates campaign_enrollments.
create or replace function public.apply_email_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  msg record;
begin
  if new.message_id is null then
    return new;
  end if;

  select * into msg from public.messages where id = new.message_id;
  if not found then
    return new;
  end if;

  case new.kind
    when 'delivered' then
      update public.messages
        set status = case when status in ('opened', 'clicked', 'replied') then status else 'delivered' end,
            delivered_at = coalesce(delivered_at, new.occurred_at)
        where id = new.message_id;
    when 'opened' then
      update public.messages
        set status = case when status = 'replied' then status else 'opened' end,
            opened_at = coalesce(opened_at, new.occurred_at)
        where id = new.message_id;
    when 'clicked' then
      update public.messages
        set status = case when status = 'replied' then status else 'clicked' end
        where id = new.message_id;
    when 'replied' then
      update public.messages
        set status = 'replied',
            replied_at = coalesce(replied_at, new.occurred_at)
        where id = new.message_id;
      update public.contacts
        set status = case when status in ('unsubscribed', 'bounced', 'converted') then status else 'replied' end
        where id = msg.contact_id;
      -- Pause every active enrollment for this contact so we don't keep emailing them.
      update public.campaign_enrollments
        set paused_at = coalesce(paused_at, new.occurred_at)
        where contact_id = msg.contact_id
          and completed_at is null
          and unsubscribed_at is null
          and paused_at is null;
    when 'bounced' then
      update public.messages set status = 'bounced' where id = new.message_id;
      update public.contacts set status = 'bounced' where id = msg.contact_id;
      update public.campaign_enrollments
        set paused_at = coalesce(paused_at, new.occurred_at)
        where contact_id = msg.contact_id
          and completed_at is null
          and paused_at is null;
    when 'complained', 'unsubscribed' then
      update public.messages set status = 'failed' where id = new.message_id;
      update public.contacts set status = 'unsubscribed' where id = msg.contact_id;
      update public.campaign_enrollments
        set unsubscribed_at = coalesce(unsubscribed_at, new.occurred_at)
        where contact_id = msg.contact_id
          and unsubscribed_at is null;
    when 'failed' then
      update public.messages set status = 'failed' where id = new.message_id;
    else
      null;
  end case;

  return new;
end;
$$;
