# BD AI

**Outreach + onboarding for every SaaS product you ship — in one multi-tenant workspace.**

Cold-email sequences that **pause themselves the second a contact replies, bounces, or unsubscribes**. Every send carries a compliant footer and a per-contact unsubscribe link. Converted users get a public onboarding checklist at `/o/[token]` — no account, no login. Next.js 16 + Supabase, row-level security on every table, running on your own Supabase and Resend accounts.

[![CI](https://github.com/Mine-FNL/clinchflow-launchpad/actions/workflows/ci.yml/badge.svg)](https://github.com/Mine-FNL/clinchflow-launchpad/actions/workflows/ci.yml)
[![Stars](https://img.shields.io/github/stars/Mine-FNL/clinchflow-launchpad?style=social)](https://github.com/Mine-FNL/clinchflow-launchpad/stargazers)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3ECF8E?logo=supabase&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/Mine-FNL/clinchflow-launchpad)](https://github.com/Mine-FNL/clinchflow-launchpad/releases/latest)

> ⭐ **If this saves you a week of glue code, [star the repo](https://github.com/Mine-FNL/clinchflow-launchpad/stargazers)** — it's the fastest way to help the next builder find it.

**In the box:** multi-step email sequences · inbound replies that halt the sequence · public onboarding flows · CSV import + export · send windows · campaign stats · EN/AR with RTL · 15 unit-test files

**Not yet:** LinkedIn and SMS exist in the schema, but nothing sends on them — email is the only live channel.

---

## What this is

A multi-tenant Next.js app that combines:

- **Outreach campaign manager** — multi-step email sequences with per-step delays, driven by a 5-minute cron
- **Lead-to-customer pipeline** — contacts flow from cold outreach into onboarding
- **Customer onboarding flows** — reusable checklists and welcome sequences your apps embed or link to
- **Multi-tenant dashboard** — every product you ship registers as an app inside the workspace and gets its own scoped contacts, campaigns, and onboarding flows

## Stack

- **Next.js 16** (App Router, React 19, Server Components, Server Actions)
- **Supabase** — Postgres + Auth + RLS for multi-tenant isolation
- **Tailwind CSS** + minimal shadcn-style primitives
- **TypeScript** strict mode

## What works end-to-end today

### Outreach

- Multi-step email sequencer: build a campaign as draft → add ordered steps
  with per-step delays → launch enrolls the audience (new contacts, all
  active contacts, or a tag filter) and sets `next_send_at` → a Vercel cron
  hits `/api/cron/sequencer` every five minutes, picks up due enrollments in
  batches of 100, renders each step (with `{{first_name}}` / `{{last_name}}` /
  `{{email}}` / `{{company}}` tokens + auto-injected compliance footer), sends
  via Resend, and advances `current_step` + `next_send_at` for the next delay.
- When an inbound `replied` / `bounced` / `unsubscribed` event fires, the
  `apply_email_event` trigger pauses every active enrollment for that contact
  so we never email someone who replied or opted out.
- A claim lease on each enrollment stops double-sends when ticks overlap;
  failed sends are retried on a later tick.
- Workspace **send windows** (start/end hour, IANA timezone, weekday CSV) —
  sends outside the window are skipped, not failed.
- Pause / resume / archive controls, duplicate campaign, test send, step
  reorder, rendered step preview, and starter templates.
- **Campaign stats** on the list and detail pages: enrolled, sent, delivered,
  opened, clicked, replied, bounced, failed.
- Contacts: single-add form + CSV import (header-based, supports the columns
  `email`, `first_name`, `last_name`, `company`, `title`, `linkedin_url`,
  `phone`, `source`, `tags`); upsert on `(organization_id, email)` so
  re-imports don't duplicate. Plus search, cursor pagination, bulk delete,
  bulk tagging, and CSV export.
- Resend outbound webhook at `/api/webhooks/resend`: signature-verified
  events (`delivered`, `opened`, `clicked`, `bounced`, `complained`,
  `failed`, plus `email.delivery_delayed`) recorded in `email_events`; a
  trigger advances `messages.status` and `contacts.status`.
- Resend inbound webhook at `/api/webhooks/resend-inbound` (optional):
  ingests replies, matches them to the most recent outbound message we sent
  to that address, records a `replied` `email_events` row (trigger pauses
  every active enrollment for that contact + flips contact status to
  `replied`), and stores the reply body as a `direction=inbound` message so
  it shows up on the campaign detail page and in `/dashboard/inbox`.

### Onboarding

- Onboarding flows: create flows scoped to an app, add ordered steps
  (welcome email, checklist item, task, call to action, survey), reorder
  them, and toggle published.
- Public onboarding viewer at `/o/[token]`: per-contact tokens minted on
  demand, no auth required; contacts mark steps complete and progress is
  written to `onboarding_progress`. Per-contact progress is also viewable in
  the dashboard.

### Workspace

- Signup → org + owner membership auto-created via DB trigger.
- Email confirmation: `/auth/callback` exchanges the code for a session and
  forwards on.
- Password reset: `/forgot-password` issues a Supabase recovery link;
  `/reset-password` lets the user set a new password after the callback
  exchange.
- Apps CRUD (create with auto-slug + collision retry, list, edit, delete)
  with a per-app logo URL.
- Multi-user workspaces: invite teammates by email **or** open link, three
  roles (owner / admin / member). Invites expire in 14 days and can be
  revoked. The email field is optional — leave it blank to mint an open link
  anyone can use, or set it to pin the invite to that address (the link is
  emailed through Resend when it is configured). Workspace switcher in the
  sidebar honors a cookie so members of multiple orgs stay scoped to one at a
  time.
- Workspace settings (`/dashboard/settings`): name, mailing address, support
  email, brand color, and send window. **The mailing address is required
  before any campaign can launch or send** (CAN-SPAM, GDPR Art. 21); support
  email is optional.
- Compliant outreach: every campaign email auto-appends a footer with the
  workspace mailing address, support email, and a per-contact unsubscribe link
  (`/u/[token]`). Contacts with status `unsubscribed` or `bounced` are skipped
  on every send.

### Platform

- Tests: 15 Vitest files covering the CSV parser (including formula-injection
  escaping), slug, email render helpers (template merge, paragraph wrap,
  footer builder, safe hrefs), Svix signature verifier, send-window logic,
  brand-color validation, env fail-fast, bearer-secret auth, rate limiting,
  the proxy's limited prefixes, and CSP nonce handling. `npm run test:coverage`
  gates `src/lib/**` at 60% lines / 55% functions / 55% branches / 60%
  statements.
- Error monitoring: optional Sentry wiring for server, edge, and browser
  runtimes; configs no-op when `NEXT_PUBLIC_SENTRY_DSN` is unset.
- Per-IP rate limiting at the proxy layer for token-based public routes
  (`/u/[token]`, `/o/[token]`, `/invite/[token]`), `/auth/callback`, and the
  bearer-gated `/api/cron/` + `/api/diagnostics` endpoints.
- Bilingual English/Arabic landing page and onboarding viewer with RTL layout.
- Dark mode with a no-flash inline theme script.
- Trust polish: branded `not-found.tsx`, two-click `ConfirmButton` for
  destructive actions (no native `confirm`/`alert`), `/healthz` endpoint for
  uptime monitors, and Terms + Privacy template pages linked from the landing
  footer.

## Rate limiting

Rate limiting lives at three layers:

1. **Supabase Auth** (signup / login / password reset / email confirm) — these
   call Supabase from the browser and are throttled by Supabase's own quotas.
   Tune them under Supabase Dashboard → Authentication → Rate Limits.
2. **App proxy** (`src/proxy.ts`) — best-effort per-IP sliding-window limit on
   `/u/` (30/min), `/o/` (60/min), `/invite/` (30/min), `/auth/callback`
   (30/min), `/api/cron/` (10/min), and `/api/diagnostics` (10/min). State is
   in-process, so on multi-region deploys an attacker can spread requests
   across edges. For hard limits, swap the `Map` in `src/lib/rate-limit.ts`
   for Upstash Redis or Vercel KV — the function signature is designed for
   that swap.
3. **Edge / network** (recommended for production) — Vercel Firewall rules
   or Cloudflare WAF in front of the deployment.

The webhook endpoints (`/api/webhooks/resend`, `/api/webhooks/resend-inbound`)
are not rate-limited at the app layer — they require a valid Svix signature.
The cron and diagnostics endpoints are both bearer-secret gated _and_ rate
limited at 10 requests/minute per IP.

## Getting started

### 1. Install

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

| Variable                                                                                   | Required for                                                                               | Notes                                                                 |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                                                                 | Everything                                                                                 | Fail-fast if missing                                                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`                                                            | Everything                                                                                 | Fail-fast if missing                                                  |
| `SUPABASE_SERVICE_ROLE_KEY`                                                                | `/o/[token]`, `/u/[token]`, `/invite/[token]`, both webhooks, the cron, `/api/diagnostics` | Server-only — never ship to the browser                               |
| `RESEND_API_KEY`                                                                           | Sending email                                                                              | Sending is disabled until both Resend vars are set                    |
| `RESEND_FROM_EMAIL`                                                                        | Sending email                                                                              |                                                                       |
| `RESEND_FROM_NAME`                                                                         | —                                                                                          | Optional friendly sender name                                         |
| `RESEND_WEBHOOK_SECRET`                                                                    | `/api/webhooks/resend`                                                                     | The `whsec_…` secret from Resend; the endpoint returns 500 when unset |
| `RESEND_INBOUND_WEBHOOK_SECRET`                                                            | `/api/webhooks/resend-inbound`                                                             | Optional — only needed for Resend Inbound replies                     |
| `CRON_SECRET`                                                                              | `/api/cron/sequencer`                                                                      | The route returns 503 when unset                                      |
| `NEXT_PUBLIC_APP_URL`                                                                      | Share links, sitemap, robots                                                               | Optional; falls back to `http://localhost:3000`                       |
| `DIAGNOSTICS_TOKEN`                                                                        | `/api/diagnostics`                                                                         | Optional; unset disables the endpoint (503)                           |
| `NEXT_PUBLIC_SENTRY_DSN`                                                                   | Error monitoring                                                                           | Optional; the SDK is a no-op when unset                               |
| `SENTRY_ENVIRONMENT`, `SENTRY_TRACES_SAMPLE_RATE`, `NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE` | Error monitoring                                                                           | Optional                                                              |

### 3. Apply the database schema

The 13 migrations in `supabase/migrations/` create the full multi-tenant
schema with RLS policies, in filename order. Apply them via the Supabase CLI
or paste them into the SQL editor:

```bash
supabase link --project-ref <your-ref>
supabase db push
```

`npm run db:types` can generate Supabase TypeScript types into
`src/lib/supabase/database.types.ts`. That file is not checked in and no
source file imports it yet — the clients are currently untyped.

### 4. Run the dev server

```bash
npm run dev
```

## Project layout

```
src/
├── app/
│   ├── (auth)/                    # login, signup, forgot + reset password
│   ├── (legal)/                   # /terms + /privacy
│   ├── api/
│   │   ├── contacts/export/       # CSV export
│   │   ├── cron/sequencer/        # 5-minute send loop
│   │   ├── diagnostics/           # bearer-gated config/health JSON
│   │   └── webhooks/              # resend + resend-inbound handlers
│   ├── auth/callback/             # Supabase email-confirmation exchange
│   ├── dashboard/                 # protected workspace
│   │   ├── apps/  contacts/  campaigns/  inbox/  settings/
│   │   └── onboarding/[flowId]/   # step editor + share link panel
│   ├── invite/[token]/            # accept an invite
│   ├── o/[token]/                 # public onboarding viewer
│   ├── u/[token]/                 # public unsubscribe
│   ├── healthz/  not-found.tsx  robots.ts  sitemap.ts
│   ├── layout.tsx
│   └── page.tsx                   # marketing landing (EN/AR)
├── components/                    # UI primitives + shared components
├── lib/
│   ├── auth.ts  brand.ts  csv.ts  csp-nonce.ts  env.ts  i18n.ts
│   ├── rate-limit.ts  send-window.ts  slug.ts
│   ├── supabase/                  # browser, server, admin, middleware, queries
│   └── email/                     # outbound + inbound email via Resend
└── proxy.ts                       # session refresh + route protection (Next 16)

supabase/
├── config.toml
├── email-templates/               # branded auth emails
└── migrations/                    # 13 files, applied in order
```

## Data model

The schema is multi-tenant by `organization_id`. Within an org, every product
you run outreach for is registered as an **app**, and the org's contacts,
campaigns, and onboarding flows are scoped to apps.

| Table                  | Purpose                                                          |
| ---------------------- | ---------------------------------------------------------------- |
| `organizations`        | Tenants (your workspace)                                         |
| `organization_members` | User ↔ org membership with roles (owner / admin / member)        |
| `organization_invites` | Pending invites with role, expiry, and optional email pin        |
| `apps`                 | Each product you run outreach + onboarding for                   |
| `contacts`             | Leads, prospects, users — scoped to org and optionally to an app |
| `campaigns`            | Outbound sequences (channel defaults to email)                   |
| `campaign_steps`       | Ordered email steps in a sequence with delays                    |
| `campaign_enrollments` | Which contacts are enrolled in which campaign + current step     |
| `messages`             | Sent + received message history (outbound + inbound)             |
| `email_events`         | Delivery / engagement / reply events from Resend                 |
| `onboarding_flows`     | Reusable onboarding sequences scoped per app                     |
| `onboarding_steps`     | Ordered steps inside a flow                                      |
| `onboarding_progress`  | Per-contact progress through a flow's steps                      |

RLS policies use the `is_org_member(uuid)` and `is_org_admin(uuid)` helpers —
every tenant table requires the requesting user to belong to the row's org
(child tables such as `campaign_steps` check through their parent). Service-role
paths (public token routes, webhooks, cron) bypass RLS by design and are gated
by token, signature, or bearer secret instead.

The `campaign_channel` enum allows `email`, `linkedin`, `sms`, and `manual`,
but only email is implemented: campaigns are created with `channel = 'email'`
and the sequencer sends exclusively through Resend.

## Scripts

| Command                 | Description                        |
| ----------------------- | ---------------------------------- |
| `npm run dev`           | Start the dev server               |
| `npm run build`         | Production build                   |
| `npm run start`         | Start the production server        |
| `npm run lint`          | ESLint (`--max-warnings=0`)        |
| `npm run typecheck`     | `tsc --noEmit`                     |
| `npm test`              | Run Vitest unit tests once         |
| `npm run test:watch`    | Run Vitest in watch mode           |
| `npm run test:coverage` | Run tests + v8 coverage (gated)    |
| `npm run format`        | Prettier write                     |
| `npm run format:check`  | Prettier check (used in CI)        |
| `npm run db:types`      | Generate Supabase TypeScript types |

## CI

`.github/workflows/ci.yml` runs on every push to `main` and every pull request:

- **`lint-and-typecheck`** on `ubuntu-latest` — install, format check, lint,
  typecheck, coverage-gated tests, production build.
- **`macos-self-hosted`** on the self-hosted `agent3-mbp-clinchflow-ci` runner
  (`self-hosted`, `macOS`, `ARM64`, `clinchflow-ci`) — the same checks on macOS
  ARM64. Fork pull requests are skipped so untrusted code never runs on the
  runner.## Production hardening

What's already locked down in `next.config.ts` + the codebase:

- **Security headers on every response** — HSTS (2y, includeSubDomains),
  `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, restrictive
  `Permissions-Policy`, and a `Content-Security-Policy` whose `script-src`
  carries no `'unsafe-inline'`.
- **`X-Powered-By` removed** — Next.js fingerprinting is suppressed.
- **Fail-fast env validation** — missing required vars throw a clear
  `"Missing required environment variable: …"` instead of a cryptic
  SDK error. Helpers in `src/lib/env.ts`; locked in by
  `src/lib/env.test.ts`.
- **Bounded cron + diagnostics auth** — single bearer-secret helper
  (`src/lib/auth.ts`) shared between `/api/cron/sequencer` and
  `/api/diagnostics`. Returns 503 when the env var is unset so
  operators can tell a deploy misconfiguration from a missing
  credential. Tests in `src/lib/auth.test.ts`.
- **Rate limiting** — best-effort sliding-window per IP on
  `/u/`, `/o/`, `/invite/`, `/auth/callback`, `/api/cron/`, and
  `/api/diagnostics`. Swap the `Map` in `src/lib/rate-limit.ts` for Upstash /
  Vercel KV on multi-region deploys.
- **Service-role discipline** — every `createAdminClient()` call site is
  token / signature / bearer gated. Dashboard actions use the
  user-context client (RLS-bound). `SECURITY.md` documents the threat
  model and the deploy-time checklist.
- **`/robots.txt` and `/sitemap.xml`** — the landing, terms, and privacy pages
  are indexable; everything else (auth, dashboard, public-onboarding,
  unsubscribe, invites, API, healthz) disallowed.

## Signup → workspace

The signup form passes a `pending_org_name` to Supabase auth metadata. The `on_auth_user_created` trigger (migration `20260508000002_user_signup_trigger.sql`) reads that name on every new `auth.users` insert and creates:

1. an `organizations` row with a slugified, collision-safe slug, and
2. an `organization_members` row with `role = 'owner'` for the new user.

Sign-ups without metadata fall back to the email local-part as the workspace
name. The dashboard layout calls `getCurrentOrg()` (`src/lib/supabase/queries.ts`)
to surface that workspace in the nav and overview.

## Going live

End-to-end deploy on Vercel + Supabase + Resend.

### 1. Provision Supabase

1. Create a Supabase project. Note the project URL, anon key, and service role
   key.
2. Apply migrations:

   ```bash
   supabase link --project-ref <ref>
   supabase db push
   ```

### 2. Provision Resend

1. Add and verify your sending domain in Resend.
2. Create an API key. Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`.
3. Add a webhook pointing at `https://<your-domain>/api/webhooks/resend`. Subscribe
   to `email.sent`, `email.delivered`, `email.opened`, `email.clicked`,
   `email.bounced`, `email.complained`, `email.failed`. Copy the signing secret
   (`whsec_…`) into `RESEND_WEBHOOK_SECRET`.
4. (Optional) **Inbound replies.** If you want replies to halt sequences and
   show up in the dashboard, configure Resend Inbound on a domain you own,
   point its webhook at `https://<your-domain>/api/webhooks/resend-inbound`,
   and set `RESEND_INBOUND_WEBHOOK_SECRET` to that webhook's `whsec_…` secret.
   Replies are matched to outbound messages by sender address, so contacts
   need to reply from the address we sent to. Without this, the
   "reply pauses sequence" behaviour only fires if some other system inserts
   a `replied` `email_events` row.

### 3. Configure Supabase Auth redirect URLs

In Supabase → Authentication → URL Configuration, add:

- Site URL: `https://<your-domain>`
- Redirect URLs: `https://<your-domain>/auth/callback`

If email confirmation is enabled, the link in the confirmation email will hit
`/auth/callback`, which exchanges the code for a session and forwards on.

**Branded auth emails** (recommended): paste the templates from
`supabase/email-templates/` into Authentication → Email Templates so the
signup-confirm, magic-link, password-reset, and email-change messages match
the rest of the brand. The README in that directory walks through the
template variables Supabase exposes.

### 4. Deploy on Vercel

1. Import the repo into Vercel.
2. Add the env vars from `.env.example` in Project Settings → Environment
   Variables. Pay attention: `SUPABASE_SERVICE_ROLE_KEY`,
   `RESEND_WEBHOOK_SECRET`, and `CRON_SECRET` must NOT have the
   `NEXT_PUBLIC_` prefix.
3. Trigger a deploy.
4. **Cron**: `vercel.json` already declares the `/api/cron/sequencer` job to
   run every 5 minutes. Vercel will start triggering it on deploy. The route
   requires `Authorization: Bearer ${CRON_SECRET}` — Vercel's cron sender
   includes the project's `CRON_SECRET` env var automatically. If you need
   to test locally, hit the endpoint with `curl -H "Authorization: Bearer
$CRON_SECRET" https://<your-domain>/api/cron/sequencer`.

### 5. Smoke-test

After the first deploy, walk through:

1. Sign up — verify a confirmation email lands and clicking it logs you in.
2. **Set workspace mailing address on `/dashboard/settings`.** Required before
   any campaign send (CAN-SPAM / GDPR).
3. Create an app on `/dashboard/apps`.
4. Import contacts via CSV on `/dashboard/contacts`.
5. Create a draft campaign on `/dashboard/campaigns`. Add at least one
   step (delay 0 = send immediately when the cron fires). Launch with
   the "new contacts" audience. Wait for the cron tick (or curl the
   endpoint manually), then verify a message arrived with the compliance
   footer and an `/u/[token]` unsubscribe link. Click the link in an
   incognito tab and confirm the contact is now `unsubscribed`. Check
   that `messages.status` advances `sent` → `delivered` → `opened` as
   Resend posts events to the webhook. For multi-step sequences, add a
   step 2 with `delay_hours = 24` and confirm the second send arrives a
   day later.
6. Create an onboarding flow, publish it, generate a `/o/[token]` link for a
   contact, open the link in an incognito tab, and confirm the steps render
   and "Mark complete" persists.
7. Sign out, click "Forgot your password?" on the login page, and walk
   through the reset flow.
8. Hit `/healthz` to confirm the uptime monitor target is live.

## Open follow-ups

Things you (the operator) still need to handle outside the codebase:

- Replace the Terms + Privacy stubs with policies reviewed by your counsel
- Tune Supabase Auth rate limits in the dashboard (signup / login / OTP)
- Swap the in-memory rate-limit store for Upstash / Vercel KV if you deploy
  to multiple regions and need hard guarantees
- LinkedIn and SMS are enum values only — no provider, no send path

## License

MIT — see [LICENSE](LICENSE).
