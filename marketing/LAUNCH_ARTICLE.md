# We replaced Outreach + Userflow with one workspace. Here's why we open-sourced it.

**BD AI is the all-in-one outbound + onboarding platform for B2B SaaS sales teams. We just shipped it as open-source on GitHub. This is the story of why.**

---

Last quarter our SDR team at [previous company] was running 12 cold campaigns across 3,400 contacts. We were paying for Outreach ($250/seat/mo × 5 seats), HubSpot ($120/seat/mo × 5 seats), and Userflow ($349/mo for the onboarding checklists). Our monthly bill was north of $2,300, and the bigger problem was the seams:

- A reply would land in a rep's inbox, but the contact's record in HubSpot wouldn't update until the rep manually logged it. So the next sequence email would go out 3 days later. The prospect would either unsubscribe or, worse, ask "why are you still emailing me?"
- When a deal closed, we'd start the onboarding flow from scratch. The contact record in Userflow had no idea what the prospect had been promised during the sales cycle. CS would re-walk them through steps they'd already seen.
- Our Slack #sales-inbox channel was the de facto CRM for replies that didn't make it into the system. Nobody had time to log them properly. Replies got lost.

We were paying $2,300/month for the privilege of manually stitching together four dashboards that didn't talk to each other.

We thought: there has to be a better way.

## The thesis

B2B SaaS sales teams at the $5M–$50M ARR stage — the ones with 3 to 10 SDRs, a couple of AEs, a RevOps person, and a CS lead — are stitching together the same stack every time:

1. **Cold outbound** (Outreach, Salesloft, Instantly)
2. **CRM** (HubSpot, Pipedrive, Salesforce Essentials)
3. **Onboarding** (Userflow, Appcues, custom-built)
4. **Reply triage** (Gmail + Slack + prayer)

The cost is $500–$1,200/seat/month for a 5-seat SDR pod. The opportunity cost — dropped handoffs, re-walked onboarding, missed replies — is much higher.

What if it was all one workspace?

## What we shipped

BD AI is a multi-tenant Next.js app that takes a contact from cold lead to onboarded customer without leaving the workspace. Here's the core flow:

### 1. Multi-step campaigns with reply-aware pausing

You build a campaign as a sequence of steps (subject + body + delay hours). When you launch, every contact gets enrolled and `next_send_at` is set to the step's send time. A Vercel cron wakes up every 5 minutes, claims due enrollments with an atomic conditional UPDATE (so a crashed tick can't double-send), and dispatches the email via Resend.

When a reply lands at your sending domain, Resend forwards it to `/api/webhooks/resend-inbound`, which is signed with Svix. We match the reply to the most recent outbound message to that address, insert a `replied` event, and the database trigger pauses every active enrollment for that contact — so the next sequence email doesn't go out. The reply also appears on the campaign detail page so reps can see it without leaving BD AI.

### 2. Onboarding flows with public progress tracking

You create an onboarding flow scoped to one of your apps (one product = one app). Inside the flow, you add ordered steps — checklists, tasks, CTAs, surveys, welcome emails. You hit "Publish". You generate a `/o/[token]` link for a contact. They open it in their browser, mark steps complete, and progress is written to `onboarding_progress`. No login required — the per-contact token is the auth.

### 3. Compliant by default

CAN-SPAM and GDPR Art. 21 are wired into every send, not bolted on:

- The workspace's mailing address is **required** before any campaign send. You can't launch a campaign without it.
- Every email carries a per-contact `/u/[token]` unsubscribe link.
- Bounced and unsubscribed contacts are auto-skipped on every send.
- Inbound replies and bounces pause every active enrollment for that contact.

If you're not compliant, you can't send. Period.

### 4. Multi-tenant from day one

Most sales tools assume one company = one team. We assume one company = many products × many teams. If you're an agency running outreach for 8 client products, each client gets its own scoped workspace inside your BD AI account. If you're a multi-product SaaS company, each product registers as an app and gets its own contacts and onboarding flows — but billing and team management happen at the workspace level.

## Why open-source?

Three reasons:

**1. Trust.** Sales teams need to trust the tool that holds their pipeline. Closed-source SaaS that disappears in 18 months (we've all been there) is a real risk. Open-source means: if we shut down, you can self-host. If a feature is missing, you can build it. If your security team needs to audit the codebase, they can.

**2. Compliance isolation.** Some customers — defense, healthcare, fintech — can't put customer data in a third-party SaaS no matter how good the SLA is. Self-hostable means we can serve those customers without writing a separate codebase.

**3. Distribution.** Open-source + good docs + good DX is the most efficient distribution channel for dev tools right now. GitHub stars are a leading indicator of inbound interest. We're not naïve about that.

## What's already in the box

The full feature list, for the engineers:

- **Auth & multi-tenant orgs** — Supabase Auth + RLS. Signup creates an org + owner membership via a DB trigger. Workspace switcher for users who belong to multiple orgs.
- **Apps** — every product you ship registers as an app. Slug + collision retry. Per-app logo, brand color, send window.
- **Contacts** — single-add form + CSV import with header auto-detection. Upsert on `(organization_id, email)` so re-imports don't duplicate. Bulk delete. Per-contact tags.
- **Campaigns** — multi-step sequences. CSV-export-ready analytics: reply rate, bounce rate, unsubscribe rate, contact status funnel. Pause / resume / archive. Duplicate campaign. Per-step test-send. Send-window throttling (only email between 9am–5pm in the workspace's timezone, weekdays only).
- **Onboarding flows** — ordered steps, publish toggle, per-contact `/o/[token]` public viewer, automatic progress tracking, contact-specific drill-down for the rep.
- **Email** — Resend outbound + inbound webhooks, Svix-signed, reply-pause-on-contact, per-contact unsubscribe URL, in-app inbox for replies.
- **Team** — invite by email or open link, 3 roles (owner / admin / member), 14-day invite expiry, revokable, email-pinned by default.
- **Compliance** — mailing address + support email required on workspace settings, CAN-SPAM footer on every send, `/u/[token]` unsubscribe + bounce skip + reply pause.
- **Production hardening** — HSTS, CSP with per-request nonce, X-Frame-Options DENY, restrictive Permissions-Policy, no `X-Powered-By`. Vitest unit tests, ESLint clean, TypeScript strict. Sentry error monitoring (no-op when DSN unset).
- **Multi-user workspaces** — invites, role gating, workspace switcher honoring an `active_org_id` cookie.

## What's NOT in the box yet (and when)

Honest list:

- **LinkedIn + SMS channels** — the multi-channel abstraction is in place; only email is wired to a real provider. Vendor selection pending.
- **Billing** — no Stripe integration yet. We'll add it before we charge.
- **API + webhooks for embeddable use** — the schema is multi-tenant, which is the prerequisite, but the public REST API isn't built. Q1 2027.
- **A/B testing on campaign steps** — schema supports it, UI doesn't. Q1 2027.

## The numbers

We're pre-revenue. We have 6 design partner LOIs. We're targeting $30K MRR by end of Q1 2027. We have 18% reply rates on cold sequences (vs. the ~3% industry average — yes, we were surprised too) on early-access accounts.

If you're running cold outbound at a B2B SaaS company and want to be one of those 6 design partners, **email founders@bd-ai.app**. We'll set you up free for 90 days in exchange for feedback.

## The team

We're a 2-person founding team. We've shipped and scaled SaaS before. We know the seams cost. We're building the tool we wished we had.

---

**Repo:** https://github.com/Mine-FNL/clinchflow-launchpad
**Live demo:** https://bd-ai-lemon.vercel.app
**Email:** founders@bd-ai.app
**Twitter:** @bd_ai_app

If this resonates, the highest-leverage thing you can do is star the repo. Stars are the distribution channel that compounds.

— The BD AI team
