-- Multi-user invites + workspace membership.
--
-- Admins create invite tokens; the public /invite/[token] page calls
-- accept_invite(token) to add the authenticated user to the org. Tokens
-- can be email-bound (only that address can accept) or open (any signed-in
-- user with the link can accept).

create table public.organization_invites (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  token text not null unique,
  email citext,
  role org_role not null default 'member',
  created_by uuid references auth.users(id) on delete set null,
  expires_at timestamptz not null default (now() + interval '14 days'),
  accepted_at timestamptz,
  accepted_by uuid references auth.users(id) on delete set null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index organization_invites_org_idx on public.organization_invites(organization_id);
create index organization_invites_token_idx on public.organization_invites(token);

alter table public.organization_invites enable row level security;

create policy "org members read invites"
  on public.organization_invites for select
  using (public.is_org_member(organization_id));

create policy "org admins create invites"
  on public.organization_invites for insert
  with check (public.is_org_admin(organization_id));

create policy "org admins update invites"
  on public.organization_invites for update
  using (public.is_org_admin(organization_id));

create policy "org admins delete invites"
  on public.organization_invites for delete
  using (public.is_org_admin(organization_id));

-- accept_invite: token-based join, runs as security definer because the
-- invitee is not yet a member of the target org and so RLS would block the
-- insert. Authorisation is enforced by the token (which is the shared
-- secret) plus optional email pinning.
create or replace function public.accept_invite(p_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  invite record;
  current_user_id uuid;
  current_user_email text;
begin
  current_user_id := auth.uid();
  if current_user_id is null then
    raise exception 'not_authenticated';
  end if;

  select email into current_user_email from auth.users where id = current_user_id;

  select * into invite from public.organization_invites where token = p_token for update;
  if not found then
    raise exception 'invite_not_found';
  end if;
  if invite.revoked_at is not null then
    raise exception 'invite_revoked';
  end if;
  if invite.accepted_at is not null then
    raise exception 'invite_already_used';
  end if;
  if invite.expires_at < now() then
    raise exception 'invite_expired';
  end if;
  if invite.email is not null and lower(invite.email) <> lower(current_user_email) then
    raise exception 'email_mismatch';
  end if;

  insert into public.organization_members (organization_id, user_id, role)
  values (invite.organization_id, current_user_id, invite.role)
  on conflict (organization_id, user_id) do update set role = excluded.role;

  update public.organization_invites
    set accepted_at = now(), accepted_by = current_user_id
    where id = invite.id;

  return invite.organization_id;
end;
$$;
