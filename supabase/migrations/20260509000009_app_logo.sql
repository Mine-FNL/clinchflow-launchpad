-- Per-app logo URL. We don't host the asset (no storage bucket); admins
-- paste a URL to a logo they already host (CDN, marketing site, etc.) and
-- the public onboarding viewer renders it in the header so customers
-- recognise the product they're being onboarded into.

alter table public.apps
  add column if not exists logo_url text;
