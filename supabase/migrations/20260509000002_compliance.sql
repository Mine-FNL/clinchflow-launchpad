-- Compliance + market-ready additions:
--   1. Workspace-level mailing address + support email so we can inject a
--      CAN-SPAM-compliant footer into every outbound email.
--   2. Track when a contact unsubscribed (the status enum already supports
--      "unsubscribed"; this column lets us see when, audit it, and never
--      re-subscribe automatically).
--   3. Reuse the per-contact onboarding_token as the unsubscribe token; the
--      URL namespaces (/o vs /u) keep the routes separate.

alter table public.organizations
  add column if not exists mailing_address text,
  add column if not exists support_email text;

alter table public.contacts
  add column if not exists unsubscribed_at timestamptz;
