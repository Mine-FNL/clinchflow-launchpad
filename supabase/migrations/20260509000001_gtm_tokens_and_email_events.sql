-- GTM additions:
--   1. Per-contact onboarding token so embedded apps can deep-link a contact
--      into a flow without an authenticated session.
--   2. email_events table for Resend webhook ingestion (delivery, open, click,
--      bounce, complaint, reply). Updates messages.status + timestamps via
--      a trigger so the dashboard always reads the latest state.

-- Enable pgcrypto for gen_random_bytes (used to mint tokens).
create extension if not exists "pgcrypto";

-- 1. Onboarding tokens ----------------------------------------------------

alter table public.contacts
  add column if not exists onboarding_token text;

create unique index if not exists contacts_onboarding_token_idx
  on public.contacts(onboarding_token)
  where onboarding_token is not null;

-- Mint an onboarding token for a contact if it doesn't have one. Idempotent.
-- Requires the caller to be a member of the contact's organization. The
-- function runs as security definer (so it can write to contacts), but
-- authorisation is enforced by checking auth.uid() against the contact's org.
create or replace function public.ensure_contact_onboarding_token(contact uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  contact_org uuid;
  existing text;
  attempt integer := 0;
  candidate text;
begin
  select organization_id, onboarding_token into contact_org, existing
    from public.contacts where id = contact;
  if contact_org is null then
    raise exception 'contact_not_found';
  end if;
  if not public.is_org_member(contact_org) then
    raise exception 'forbidden';
  end if;
  if existing is not null then
    return existing;
  end if;

  loop
    candidate := encode(gen_random_bytes(18), 'base64');
    -- base64 padding/url-unsafe chars: strip and shorten.
    candidate := replace(replace(replace(candidate, '+', ''), '/', ''), '=', '');
    candidate := substr(candidate, 1, 24);
    begin
      update public.contacts set onboarding_token = candidate where id = contact;
      return candidate;
    exception when unique_violation then
      attempt := attempt + 1;
      if attempt > 8 then
        raise exception 'could_not_mint_onboarding_token';
      end if;
    end;
  end loop;
end;
$$;

-- 2. Email events ---------------------------------------------------------

create type email_event_kind as enum (
  'sent',
  'delivered',
  'opened',
  'clicked',
  'bounced',
  'complained',
  'replied',
  'failed',
  'unsubscribed'
);

create table public.email_events (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.messages(id) on delete cascade,
  external_id text,
  kind email_event_kind not null,
  raw jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index email_events_message_idx on public.email_events(message_id);
create index email_events_external_idx on public.email_events(external_id);
create index email_events_kind_idx on public.email_events(kind);

alter table public.email_events enable row level security;

-- Org members can read events for their messages.
create policy "org members read email_events"
  on public.email_events for select
  using (
    exists (
      select 1 from public.messages m
      where m.id = email_events.message_id
        and public.is_org_member(m.organization_id)
    )
  );

-- Webhook handler runs as the service role (bypasses RLS), so we don't add
-- insert policies — RLS will block normal users from writing here.

-- Trigger: when an event lands, advance messages.status + corresponding
-- timestamp, and reflect terminal states on the contact.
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
    when 'bounced' then
      update public.messages set status = 'bounced' where id = new.message_id;
      update public.contacts set status = 'bounced' where id = msg.contact_id;
    when 'complained', 'unsubscribed' then
      update public.messages set status = 'failed' where id = new.message_id;
      update public.contacts set status = 'unsubscribed' where id = msg.contact_id;
    when 'failed' then
      update public.messages set status = 'failed' where id = new.message_id;
    else
      -- 'sent' is recorded by the action that called Resend; nothing to do.
      null;
  end case;

  return new;
end;
$$;

create trigger email_events_apply
  after insert on public.email_events
  for each row execute function public.apply_email_event();
