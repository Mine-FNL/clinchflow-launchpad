-- Per-workspace accent color, applied on the public unsubscribe and
-- onboarding-viewer pages so customer-facing surfaces don't all read as
-- "Clinchflow purple". Optional — null means use the default.

alter table public.organizations
  add column if not exists brand_color text;
