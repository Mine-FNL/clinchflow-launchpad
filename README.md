# BD AI

Embeddable business-development AI: outreach + onboarding for every SaaS product you ship. Acquire leads, run compliant cold sequences, and walk converted users through per-app onboarding flows — all from one multi-tenant workspace that drops into the apps you already have.

## What this is

A multi-tenant Next.js app that combines:

- **Outreach campaign manager** — multi-step sequences across email, LinkedIn, SMS
- **Lead-to-customer pipeline** — contacts flow from cold outreach into onboarding
- **Customer onboarding flows** — reusable checklists and welcome sequences your apps embed or link to
- **Multi-tenant dashboard** — every product you ship registers as an app inside the workspace and gets its own scoped contacts, campaigns, and onboarding flows

## Stack

- **Next.js 16** (App Router, React 19, Server Components, Server Actions)
- **Supabase** — Postgres + Auth + RLS for multi-tenant isolation
- **Tailwind CSS** + minimal shadcn-style primitives
- **TypeScript** strict mode

## What works end-to-end today

- Signup → org + owner membership auto-created via DB trigger
- Email confirmation: `/auth/callback` exchanges the code for a session and forwards on
- Apps CRUD (create with auto-slug + collision retry, list, delete)
- Contacts: single-add form + CSV import (header-based, supports the columns
  `email`, `first_name`, `last_name`, `company`, `title`, `linkedin_url`,
  `phone`, `source`, `tags`); upsert on `(organization_id, email)` so re-imports
  don't duplicate
- Multi-step email sequencer: build a campaign as draft → add ordered
  steps with per-step delays → launch enrolls the audience and sets
  `next_send_at` → a Vercel cron hits `/api/cron/sequencer` every five
  minutes, picks up due enrollments in batches of 100, renders each
  step (with `{{first_name}}` / `{{last_name}}` / `{{email}}` /
  `{{company}}` tokens + auto-injected compliance footer), sends via
  Resend, and advances `current_step` + `next_send_at` for the next
  delay. When an inbound `replied` / `bounced` / `unsubscribed` event
  fires, the email_events trigger pauses every active enrollment for
  that contact so we never email someone who replied or opted out.
- Pause / resume / archive controls on the campaign detail page.
- Onboarding flows: create flows scoped to an app, add ordered steps (checklist
  items, tasks, CTAs, surveys, welcome emails), publish toggle
- Public onboarding viewer at `/o/[token]`: per-contact tokens minted on demand,
  no auth required; contacts mark steps complete and progress is written to
  `onboarding_progress`
- Resend outbound webhook at `/api/webhooks/resend`: signature-verified
  events (`delivered`, `opened`, `clicked`, `bounced`, `complained`,
  `failed`) recorded in `email_events`; a trigger advances `messages.status`
  and `contacts.status`
- Resend inbound webhook at `/api/webhooks/resend-inbound` (optional):
  ingests replies, matches them to the most recent outbound message we
  sent to that address, records a `replied` `email_events` row (trigger
  pauses every active enrollment for that contact + flips contact status
  to `replied`), and stores the reply body as a `direction=inbound`
  message so it shows up on the campaign detail page
- Workspace settings (`/dashboard/settings`): rename, mailing address, support
  email — required before any campaign send
- Multi-user workspaces: invite teammates by email or open link, three roles
  (owner / admin / member). Invites expire in 14 days, can be revoked, and are
  email-pinned by default. Workspace switcher in the sidebar honors a cookie
  so members of multiple orgs stay scoped to one at a time.
- Compliant outreach: every campaign email auto-appends a footer with the
  workspace mailing address, support email, and a per-contact unsubscribe link
  (`/u/[token]`). Contacts with status `unsubscribed` or `bounced` are skipped
  on every send. Mailing address is required (CAN-SPAM, GDPR Art. 21).
- Password reset: `/forgot-password` issues a Supabase recovery link;
  `/reset-password` lets the user set a new password after the callback
  exchange.
- Trust polish: branded `not-found.tsx`, two-click `ConfirmButton` for
  destructive actions (no native `confirm`/`alert`), `/healthz` endpoint for
  uptime monitors
- Terms + Privacy template pages linked from the landing footer
- Tests: Vitest covers the high-risk pure functions — CSV parser, slug,
  email render helpers (template merge, paragraph wrap, footer builder),
  Svix signature verifier
- Error monitoring: optional Sentry wiring for server, edge, and browser
  runtimes; configs no-op when `NEXT_PUBLIC_SENTRY_DSN` is unset
- Per-IP rate limiting at the proxy layer for token-based public routes
  (`/u/[token]`, `/o/[token]`, `/invite/[token]`) and `/auth/callback`,
  to deter token enumeration and callback abuse

## Rate limiting

Rate limiting lives at three layers:

1. **Supabase Auth** (signup / login / password reset / email confirm) — these
   call Supabase from the browser and are throttled by Supabase's own quotas.
   Tune them under Supabase Dashboard → Authentication → Rate Limits.
2. **App proxy** (`src/proxy.ts`) — best-effort per-IP sliding-window limit
   on `/u/`, `/o/`, `/invite/`, and `/auth/callback`. State is in-process,
   so on multi-region deploys an attacker can spread requests across edges.
   For hard limits, swap the `Map` in `src/lib/rate-limit.ts` for Upstash
   Redis or Vercel KV — the function signature is designed for that swap.
3. **Edge / network** (recommended for production) — Vercel Firewall rules
   or Cloudflare WAF in front of the deployment.

Webhook + cron endpoints aren't rate-limited at the app layer because they
already require a signed payload (`Svix`) or bearer secret.

## Getting started

### 1. Install

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in your Supabase project values:

```bash
cp .env.example .env.local
```

Required for the dashboard:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Required for the public onboarding viewer (`/o/[token]`) and the Resend webhook:

- `SUPABASE_SERVICE_ROLE_KEY` (server-only — never ship to the browser)

Required for outbound email:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `RESEND_WEBHOOK_SECRET` (the `whsec_…` secret shown when you create the webhook in Resend)

Optional:

- `NEXT_PUBLIC_APP_URL` — base URL used when generating shareable
  `/o/[token]` links. Defaults to `http://localhost:3000` in dev; set to your
  production URL in deployment.

### 3. Apply the database schema

The migration in `supabase/migrations/` creates the full multi-tenant schema with RLS policies. Apply it via the Supabase CLI or paste it into the SQL editor:

```bash
supabase link --project-ref <your-ref>
supabase db push
```

Then regenerate typed clients:

```bash
npm run db:types
```

### 4. Run the dev server

```bash
npm run dev
```

## Project layout

```
src/
├── app/
│   ├── (auth)/                    # login + signup
│   ├── (legal)/                   # /terms + /privacy
│   ├── api/webhooks/resend/       # Resend webhook handler
│   ├── auth/callback/             # Supabase email-confirmation exchange
│   ├── dashboard/                 # protected workspace
│   │   ├── apps/
│   │   ├── contacts/
│   │   ├── campaigns/
│   │   └── onboarding/[flowId]/   # step editor + share link panel
│   ├── o/[token]/                 # public onboarding viewer
│   ├── layout.tsx
│   └── page.tsx                   # marketing landing
├── components/                    # UI primitives + shared components
├── lib/
│   ├── env.ts                     # env-var helpers (fail-fast)
│   ├── supabase/                  # browser, server, admin (service role) clients
│   └── email/                     # outbound email via Resend
└── proxy.ts                       # session refresh + route protection (Next 16)

supabase/
├── config.toml
└── migrations/
    ├── 20260508000001_initial_schema.sql
    ├── 20260508000002_user_signup_trigger.sql
    └── 20260509000001_gtm_tokens_and_email_events.sql
```

## Data model

The schema is multi-tenant by `organization_id`. Within an org, every product you run outreach for is registered as an **app**, and the org's contacts, campaigns, and onboarding flows are scoped to apps.

| Table                  | Purpose                                                          |
| ---------------------- | ---------------------------------------------------------------- |
| `organizations`        | Tenants (your workspace)                                         |
| `organization_members` | User ↔ org membership with roles (owner / admin / member)        |
| `apps`                 | Each product you run outreach + onboarding for                   |
| `contacts`             | Leads, prospects, users — scoped to org and optionally to an app |
| `campaigns`            | Outbound sequences (email / LinkedIn / SMS / manual)             |
| `campaign_steps`       | Ordered steps in a sequence with delays                          |
| `campaign_enrollments` | Which contacts are enrolled in which campaign + current step     |
| `messages`             | Sent + received message history (outbound + inbound)             |
| `onboarding_flows`     | Reusable onboarding sequences scoped per app                     |
| `onboarding_steps`     | Ordered steps inside a flow                                      |
| `onboarding_progress`  | Per-contact progress through a flow's steps                      |

RLS policies use the `is_org_member(uuid)` and `is_org_admin(uuid)` helpers — every tenant table requires the requesting user to belong to the row's org.

## Scripts

| Command                 | Description                          |
| ----------------------- | ------------------------------------ |
| `npm run dev`           | Start the dev server                 |
| `npm run build`         | Production build                     |
| `npm run start`         | Start the production server          |
| `npm run lint`          | ESLint                               |
| `npm run typecheck`     | `tsc --noEmit`                       |
| `npm test`              | Run Vitest unit tests once           |
| `npm run test:watch`    | Run Vitest in watch mode             |
| `npm run test:coverage` | Run tests + v8 coverage (gated)      |
| `npm run format`        | Prettier write                       |
| `npm run format:check`  | Prettier check (used in CI)          |
| `npm run db:types`      | Regenerate Supabase TypeScript types |

## Production hardening

What's already locked down in `next.config.ts` + the codebase:

- **Security headers on every response** — HSTS (2y, includeSubDomains),
  `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, restrictive
  `Permissions-Policy`, and a strict `Content-Security-Policy` with a
  per-request nonce (no `'unsafe-inline'` for scripts).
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
  `/u/`, `/o/`, `/invite/`, `/auth/callback`. Swap the `Map` in
  `src/lib/rate-limit.ts` for Upstash / Vercel KV on multi-region
  deploys.
- **Service-role discipline** — every `createAdminClient()` call site is
  token / signature / bearer gated. Dashboard actions use the
  user-context client (RLS-bound). `SECURITY.md` documents the threat
  model and the deploy-time checklist.
- **`/robots.txt` and `/sitemap.xml`** — public marketing pages
  indexable; everything else (auth, dashboard, public-onboarding,
  API, healthz) disallowed.

## Signup → workspace

The signup form passes a `pending_org_name` to Supabase auth metadata. The `on_auth_user_created` trigger (migration `20260508000002_user_signup_trigger.sql`) reads that name on every new `auth.users` insert and creates:

1. an `organizations` row with a slugified, collision-safe slug, and
2. an `organization_members` row with `role = 'owner'` for the new user.

OAuth or password sign-ups without metadata fall back to the email local-part as the workspace name. The dashboard layout calls `getCurrentOrg()` (`src/lib/supabase/queries.ts`) to surface that workspace in the nav and overview.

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

3. (Optional but recommended) regenerate typed clients:

   ```bash
   npm run db:types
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
3. Trigger a deploy. The CI workflow already runs `format:check`, `lint`,
   `typecheck`, and `build` on every PR.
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
