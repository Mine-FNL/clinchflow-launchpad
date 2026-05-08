-- Clinchflow Launchpad — initial schema
-- Multi-tenant outreach + onboarding platform.
-- Hierarchy: org -> app -> {contacts, campaigns, onboarding_flows}

set check_function_bodies = off;

-- =========================================================================
-- Extensions
-- =========================================================================
create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- =========================================================================
-- Enums
-- =========================================================================
create type org_role as enum ('owner', 'admin', 'member');
create type contact_status as enum ('new', 'contacted', 'replied', 'qualified', 'converted', 'unsubscribed', 'bounced');
create type campaign_status as enum ('draft', 'active', 'paused', 'archived');
create type campaign_channel as enum ('email', 'linkedin', 'sms', 'manual');
create type message_direction as enum ('outbound', 'inbound');
create type message_status as enum ('queued', 'sent', 'delivered', 'opened', 'clicked', 'replied', 'bounced', 'failed');
create type onboarding_step_kind as enum ('welcome_email', 'checklist_item', 'task', 'call_to_action', 'survey');
create type onboarding_progress_state as enum ('pending', 'in_progress', 'completed', 'skipped');

-- =========================================================================
-- Helper: updated_at trigger
-- =========================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================================
-- Organizations + memberships
-- =========================================================================
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger organizations_set_updated_at
  before update on public.organizations
  for each row execute function public.set_updated_at();

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role org_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create index organization_members_user_idx on public.organization_members(user_id);

-- Membership helper (used in RLS policies on every tenant table).
create or replace function public.is_org_member(org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members
    where organization_id = org and user_id = auth.uid()
  );
$$;

create or replace function public.is_org_admin(org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members
    where organization_id = org
      and user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

-- =========================================================================
-- Apps (each product the org runs outreach + onboarding for)
-- =========================================================================
create table public.apps (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  website_url text,
  brand_color text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);

create index apps_org_idx on public.apps(organization_id);

create trigger apps_set_updated_at
  before update on public.apps
  for each row execute function public.set_updated_at();

-- =========================================================================
-- Contacts (leads / users being onboarded)
-- =========================================================================
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  app_id uuid references public.apps(id) on delete set null,
  email citext,
  first_name text,
  last_name text,
  company text,
  title text,
  linkedin_url text,
  phone text,
  status contact_status not null default 'new',
  source text,
  tags text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, email)
);

create index contacts_org_idx on public.contacts(organization_id);
create index contacts_app_idx on public.contacts(app_id);
create index contacts_status_idx on public.contacts(status);

create trigger contacts_set_updated_at
  before update on public.contacts
  for each row execute function public.set_updated_at();

-- =========================================================================
-- Campaigns (outbound outreach sequences)
-- =========================================================================
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  app_id uuid not null references public.apps(id) on delete cascade,
  name text not null,
  description text,
  channel campaign_channel not null default 'email',
  status campaign_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index campaigns_org_idx on public.campaigns(organization_id);
create index campaigns_app_idx on public.campaigns(app_id);

create trigger campaigns_set_updated_at
  before update on public.campaigns
  for each row execute function public.set_updated_at();

create table public.campaign_steps (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  step_order integer not null,
  delay_hours integer not null default 0,
  subject text,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, step_order)
);

create trigger campaign_steps_set_updated_at
  before update on public.campaign_steps
  for each row execute function public.set_updated_at();

create table public.campaign_enrollments (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  current_step integer not null default 0,
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unsubscribed_at timestamptz,
  unique (campaign_id, contact_id)
);

create index campaign_enrollments_contact_idx on public.campaign_enrollments(contact_id);

-- =========================================================================
-- Messages (outbound + inbound history per contact)
-- =========================================================================
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  campaign_step_id uuid references public.campaign_steps(id) on delete set null,
  direction message_direction not null,
  channel campaign_channel not null,
  status message_status not null default 'queued',
  subject text,
  body text,
  external_id text,
  sent_at timestamptz,
  delivered_at timestamptz,
  opened_at timestamptz,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);

create index messages_org_idx on public.messages(organization_id);
create index messages_contact_idx on public.messages(contact_id);
create index messages_campaign_idx on public.messages(campaign_id);
create index messages_status_idx on public.messages(status);

-- =========================================================================
-- Onboarding flows (per-app sequence shown to converted contacts)
-- =========================================================================
create table public.onboarding_flows (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  app_id uuid not null references public.apps(id) on delete cascade,
  name text not null,
  description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index onboarding_flows_app_idx on public.onboarding_flows(app_id);

create trigger onboarding_flows_set_updated_at
  before update on public.onboarding_flows
  for each row execute function public.set_updated_at();

create table public.onboarding_steps (
  id uuid primary key default gen_random_uuid(),
  flow_id uuid not null references public.onboarding_flows(id) on delete cascade,
  step_order integer not null,
  kind onboarding_step_kind not null,
  title text not null,
  body text,
  cta_label text,
  cta_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (flow_id, step_order)
);

create trigger onboarding_steps_set_updated_at
  before update on public.onboarding_steps
  for each row execute function public.set_updated_at();

create table public.onboarding_progress (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  flow_id uuid not null references public.onboarding_flows(id) on delete cascade,
  step_id uuid not null references public.onboarding_steps(id) on delete cascade,
  state onboarding_progress_state not null default 'pending',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (contact_id, step_id)
);

create index onboarding_progress_contact_idx on public.onboarding_progress(contact_id);
create index onboarding_progress_flow_idx on public.onboarding_progress(flow_id);

create trigger onboarding_progress_set_updated_at
  before update on public.onboarding_progress
  for each row execute function public.set_updated_at();

-- =========================================================================
-- Row Level Security
-- =========================================================================
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.apps enable row level security;
alter table public.contacts enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_steps enable row level security;
alter table public.campaign_enrollments enable row level security;
alter table public.messages enable row level security;
alter table public.onboarding_flows enable row level security;
alter table public.onboarding_steps enable row level security;
alter table public.onboarding_progress enable row level security;

-- Organizations: members can read; admins/owners can update.
create policy "org members can read org"
  on public.organizations for select
  using (public.is_org_member(id));

create policy "org admins can update org"
  on public.organizations for update
  using (public.is_org_admin(id));

create policy "authenticated users can create org"
  on public.organizations for insert
  with check (auth.uid() is not null);

-- Memberships: a user can see their own memberships; admins manage members in their org.
create policy "users see own memberships"
  on public.organization_members for select
  using (user_id = auth.uid() or public.is_org_member(organization_id));

create policy "admins manage memberships"
  on public.organization_members for all
  using (public.is_org_admin(organization_id))
  with check (public.is_org_admin(organization_id));

-- Tenant tables: members can do everything within their org.
create policy "org members manage apps"
  on public.apps for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "org members manage contacts"
  on public.contacts for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "org members manage campaigns"
  on public.campaigns for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "org members manage campaign_steps"
  on public.campaign_steps for all
  using (
    exists (
      select 1 from public.campaigns c
      where c.id = campaign_steps.campaign_id
        and public.is_org_member(c.organization_id)
    )
  )
  with check (
    exists (
      select 1 from public.campaigns c
      where c.id = campaign_steps.campaign_id
        and public.is_org_member(c.organization_id)
    )
  );

create policy "org members manage campaign_enrollments"
  on public.campaign_enrollments for all
  using (
    exists (
      select 1 from public.campaigns c
      where c.id = campaign_enrollments.campaign_id
        and public.is_org_member(c.organization_id)
    )
  )
  with check (
    exists (
      select 1 from public.campaigns c
      where c.id = campaign_enrollments.campaign_id
        and public.is_org_member(c.organization_id)
    )
  );

create policy "org members manage messages"
  on public.messages for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "org members manage onboarding_flows"
  on public.onboarding_flows for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "org members manage onboarding_steps"
  on public.onboarding_steps for all
  using (
    exists (
      select 1 from public.onboarding_flows f
      where f.id = onboarding_steps.flow_id
        and public.is_org_member(f.organization_id)
    )
  )
  with check (
    exists (
      select 1 from public.onboarding_flows f
      where f.id = onboarding_steps.flow_id
        and public.is_org_member(f.organization_id)
    )
  );

create policy "org members manage onboarding_progress"
  on public.onboarding_progress for all
  using (
    exists (
      select 1 from public.onboarding_flows f
      where f.id = onboarding_progress.flow_id
        and public.is_org_member(f.organization_id)
    )
  )
  with check (
    exists (
      select 1 from public.onboarding_flows f
      where f.id = onboarding_progress.flow_id
        and public.is_org_member(f.organization_id)
    )
  );
