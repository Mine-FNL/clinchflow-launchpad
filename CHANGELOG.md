# Changelog

## v0.1.0 — released 2027-01-01

Tag `v0.1.0` points at a commit dated 2026-12-27; the commit history before the
tag starts on 2026-05-08.

Initial release of BD AI — multi-tenant outreach + onboarding for SaaS teams.

- Multi-step cold-email sequences that pause automatically on reply, bounce or unsubscribe
- Public, no-login onboarding checklists at `/o/[token]`
- Contacts with CSV import/export, workspace send windows and campaign stats
- EN/AR with RTL
- Stack: Next.js 16, Supabase (Postgres + Auth + RLS on every table), Tailwind CSS, Resend
- Email is the only live channel — LinkedIn and SMS exist in the schema but nothing sends on them
