# Clinchflow Launchpad

Centralized outreach + onboarding for the Clinchflow app suite. Acquire leads, run sequences, and onboard customers from one workspace, across every product you ship.

## What this is

A multi-tenant Next.js app that combines:

- **Outreach campaign manager** — multi-step sequences across email, LinkedIn, SMS
- **Lead-to-customer pipeline** — contacts flow from cold outreach into onboarding
- **Customer onboarding flows** — reusable checklists and welcome sequences your apps embed or link to
- **Multi-tenant dashboard** — every Clinchflow app is registered as a tenant inside your workspace

## Stack

- **Next.js 15** (App Router, React 19 RC, Server Components)
- **Supabase** — Postgres + Auth + RLS for multi-tenant isolation
- **Tailwind CSS** + minimal shadcn-style primitives
- **TypeScript** strict mode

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

Required:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Optional (for outbound email):

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`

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
│   ├── (auth)/             # login + signup
│   ├── dashboard/          # protected workspace
│   │   ├── apps/
│   │   ├── contacts/
│   │   ├── campaigns/
│   │   └── onboarding/
│   ├── layout.tsx
│   └── page.tsx            # marketing landing
├── components/             # UI primitives + shared components
├── lib/
│   ├── supabase/           # browser, server, middleware clients
│   ├── email/              # outbound email (Resend stub)
│   └── utils.ts
└── middleware.ts           # session refresh + route protection

supabase/
├── config.toml
└── migrations/
    └── 20260508000001_initial_schema.sql
```

## Data model

The schema is multi-tenant by `organization_id`. Within an org, every product you run outreach for is registered as an **app**, and the org's contacts, campaigns, and onboarding flows are scoped to apps.

| Table                  | Purpose                                                            |
| ---------------------- | ------------------------------------------------------------------ |
| `organizations`        | Tenants (your workspace)                                           |
| `organization_members` | User ↔ org membership with roles (owner / admin / member)         |
| `apps`                 | Each product you run outreach + onboarding for                     |
| `contacts`             | Leads, prospects, users — scoped to org and optionally to an app   |
| `campaigns`            | Outbound sequences (email / LinkedIn / SMS / manual)               |
| `campaign_steps`       | Ordered steps in a sequence with delays                            |
| `campaign_enrollments` | Which contacts are enrolled in which campaign + current step       |
| `messages`             | Sent + received message history (outbound + inbound)               |
| `onboarding_flows`     | Reusable onboarding sequences scoped per app                       |
| `onboarding_steps`     | Ordered steps inside a flow                                        |
| `onboarding_progress`  | Per-contact progress through a flow's steps                        |

RLS policies use the `is_org_member(uuid)` and `is_org_admin(uuid)` helpers — every tenant table requires the requesting user to belong to the row's org.

## Scripts

| Command               | Description                                  |
| --------------------- | -------------------------------------------- |
| `npm run dev`         | Start the dev server                         |
| `npm run build`       | Production build                             |
| `npm run start`       | Start the production server                  |
| `npm run lint`        | ESLint                                       |
| `npm run typecheck`   | `tsc --noEmit`                               |
| `npm run format`      | Prettier write                               |
| `npm run format:check`| Prettier check (used in CI)                  |
| `npm run db:types`    | Regenerate Supabase TypeScript types         |

## Next steps

This scaffold is the foundation. Open follow-ups before this is production-ready:

- Wire workspace creation to a server action that inserts an `organizations` row + `organization_members` row on signup (currently the form only stores the workspace name on the user metadata)
- Build the campaign sequencer / scheduler (cron or Supabase Edge Function) using `src/lib/email/send.ts`
- Add CRUD UIs for apps, contacts (CSV import), campaigns, and onboarding flows
- Public onboarding viewer that an embedded app can deep-link a contact into
