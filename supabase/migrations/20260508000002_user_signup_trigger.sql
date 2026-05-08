-- Auto-provision an organization + owner membership for every new auth user.
-- Reads the workspace name from auth user metadata (`pending_org_name`),
-- falls back to the email local-part, then to a generic name.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  org_name text;
  base_slug text;
  final_slug text;
  attempt integer := 0;
  new_org_id uuid;
begin
  org_name := nullif(trim(new.raw_user_meta_data ->> 'pending_org_name'), '');
  if org_name is null then
    org_name := coalesce(nullif(split_part(new.email, '@', 1), ''), 'My workspace');
  end if;

  base_slug := lower(regexp_replace(org_name, '[^a-zA-Z0-9]+', '-', 'g'));
  base_slug := trim(both '-' from base_slug);
  if base_slug is null or base_slug = '' then
    base_slug := 'workspace';
  end if;

  final_slug := base_slug;
  while exists (select 1 from public.organizations where slug = final_slug) loop
    attempt := attempt + 1;
    final_slug := base_slug || '-' || substr(md5(random()::text || clock_timestamp()::text), 1, 6);
    if attempt > 6 then
      -- Fall back to user id; guaranteed unique.
      final_slug := base_slug || '-' || replace(new.id::text, '-', '');
      exit;
    end if;
  end loop;

  insert into public.organizations (name, slug)
  values (org_name, final_slug)
  returning id into new_org_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_org_id, new.id, 'owner');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
