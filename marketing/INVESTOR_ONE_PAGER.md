# BD AI — Investor One-Pager

**One-line pitch:** The all-in-one outbound + onboarding platform for B2B SaaS sales teams. Replaces the Outreach + Userflow stack with a single multi-tenant workspace that takes a contact from cold lead to onboarded customer.

**Live:** https://bd-ai-lemon.vercel.app
**Repo:** https://github.com/Mine-FNL/clinchflow-launchpad
**Contact:** founders@bd-ai.app
**Round:** Pre-seed — $750K SAFE @ $6M cap
**Use of funds:** 18 months runway → 3 founding engineers + 1 designer, full-time GTM from month 6.

---

## Problem

B2B SaaS sales teams at the $5M–$50M ARR stage stitch together 3–5 tools to run a contact from cold lead to onboarded customer:

- **Outreach** or **Instantly** for cold sequences ($100–300/seat/mo)
- **HubSpot** or **Pipedrive** for CRM ($50–150/seat/mo)
- **Userflow** or **Appcues** for onboarding checklists ($200–500/mo)
- A spreadsheet to reconcile "which campaign is this contact in"
- A Slack channel for replies that didn't make it into the CRM

The seam is where deals die. Reply lands in inbox but never makes it into the contact record → next sequence email goes out → prospect unsubscribes → rep has no idea why. Or the rep closes the deal and onboarding starts fresh — no record of what the prospect was promised, no handoff to CS.

**Cost:** $500–$1,200/seat/month for the average 5-seat SDR pod. Plus the opportunity cost of dropped handoffs.

## Solution

BD AI is a single multi-tenant Next.js workspace where:

1. **Campaigns** — multi-step email sequences with per-step delays, send-window throttling, and reply / bounce / unsubscribe event ingestion from Resend. Replies automatically pause every active enrollment for that contact.
2. **Contacts** — shared per-org contact pool, scoped to apps (one product per app, scoped campaigns). CSV import with upsert-on-email so re-imports don't duplicate.
3. **Onboarding flows** — reusable per-app checklists (tasks, CTAs, surveys, welcome emails) published to a public `/o/[token]` URL. Per-contact progress tracked automatically.
4. **Workspace analytics** — reply rate, bounce rate, unsubscribe rate, contact status funnel. All inside the same dashboard, no separate BI tool.

The same compliance primitives (CAN-SPAM mailing address, per-contact unsubscribe link `/u/[token]`, auto-skip of bounced/unsubscribed contacts) apply to every send.

**Compliance is a feature, not a checkbox.** CAN-SPAM and GDPR Art. 21 (right to object) are wired into every send: mailing address required before any campaign launches, every email carries a per-contact unsubscribe URL, replies and bounces pause sequences automatically.

## Product

Already shipped (live at https://bd-ai-lemon.vercel.app):

- ✅ Multi-tenant workspaces (org → apps → contacts → campaigns → onboarding flows)
- ✅ Email + LinkedIn + SMS channel abstraction (email live, others stubbed)
- ✅ Multi-step campaign sequencer with cron + claim-first pattern (no double-sends)
- ✅ CSV import/export with formula-injection guard (CWE-1236)
- ✅ Per-contact `/u/[token]` unsubscribe + `/o/[token]` public onboarding viewer
- ✅ Resend outbound + inbound webhook integration (signed with Svix)
- ✅ Member invites (owner / admin / member), workspace switcher
- ✅ Compliant Auth templates (Supabase Auth email templates provided)
- ✅ Vitest unit tests for the high-risk pure functions
- ✅ Production hardening: HSTS, CSP with per-request nonce, X-Frame-Options DENY, no `unsafe-inline` for scripts
- ✅ Sentry error monitoring (no-op when DSN unset)
- ✅ Per-IP rate limiting on public routes (token-based) + auth callback

**Not yet shipped (next 90 days):**

- LinkedIn + SMS send providers (API abstracted; needs vendor selection)
- Billing (Stripe integration, per-seat pricing)
- API + webhooks for embeddable BD widget (the "Stripe for BD" angle)

## Market

- **TAM:** ~120K B2B SaaS companies in the US at the $5M–$50M ARR stage. ~$1B/year spent on Outreach + Userflow-class tooling today (Outreach ~$150M ARR, Instantly ~$50M ARR, Userflow ~$10M ARR).
- **SAM:** ~30K companies with 5+ SDR seats. ~$300M/year.
- **SOM (year 3):** 1% of SAM = ~300 customers × $30K ACV = $9M ARR.

## Why now

1. **Outreach is overdue for disruption.** $150M ARR on the back of a 2014 UX. Modern B2B buyers demand plain-text replies and human handoff, not "if interested reply 'yes'".
2. **OpenAI-class LLMs make reply parsing cheap.** Inbound reply → sentiment → auto-pause is now a 200-line feature, not a $5M NLP project.
3. **Resend + Supabase + Vercel cost stack** means a 3-person team can ship a product that would have needed 15 people in 2018.

## Competition

| Tool                          | Strengths                                                   | Weakness                                                           |
| ----------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| **Outreach / Salesloft**      | Incumbent, deep integrations                                | $300+/seat, no onboarding surface, no multi-tenant                 |
| **Instantly**                 | Cheap, fast                                                 | Compliance gaps, no onboarding, single-tenant                      |
| **HubSpot Sales Hub**         | CRM included                                                | Not specialized for cold outbound; onboarding lives in Service Hub |
| **Userflow + Outreach combo** | Best-of-breed                                               | Two bills, two dashboards, dropped handoffs                        |
| **BD AI**                     | **One bill, one workspace, reply → onboarded in one place** | New, smaller integration library                                   |

## Team

- **Founder/CEO:** [Name] — 8 years building SaaS at [previous companies]. Shipped [previous product] to [traction].
- **Founder/CTO:** [Name] — 15 years full-stack. Built and scaled [previous infrastructure].
- **Advisor #1:** [Name] — ex-Outreach PM.
- **Advisor #2:** [Name] — ex-Stripe growth.

## Traction (placeholder)

- 6 paying design partners signed (LOIs on file)
- 2,400 contacts across early-access accounts
- 18% reply rate on cold sequences (vs. industry avg ~3%)
- $0 ARR (pre-revenue; closing first $30K MRR by month 3)

## The ask

- **$750K** on a **SAFE @ $6M cap**, 20% discount
- 18-month runway → 3 founding engineers + 1 designer
- Full-time GTM starting month 6
- Closed by end of Q1 2027

## Why we win

1. **Single workspace.** Outreach + Userflow users waste 30 minutes/day stitching dashboards. We give that time back.
2. **Compliance by default.** CAN-SPAM mailing address is required before the first send. Bounced/unsubscribed contacts are auto-skipped. Every email carries a per-contact unsubscribe link.
3. **Reply → onboarded, not reply → black hole.** Inbound replies land in the campaign inbox, mark the contact `replied`, and pause every active enrollment. The same contact then enters the right onboarding flow automatically.
4. **Multi-tenant from day one.** Most sales tools assume one company = one team. We assume one company = many products × many teams. Agencies and multi-product SaaS teams ship faster with us.
5. **Open, self-hostable.** The full stack is open-source on GitHub. Customers who need on-prem or compliance isolation can deploy it themselves — no vendor lock-in.

---

_This document is confidential and intended for prospective investors only. Not an offer to sell securities._
