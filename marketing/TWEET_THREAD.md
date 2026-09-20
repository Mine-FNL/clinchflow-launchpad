# BD AI — Launch Tweet Thread (12 tweets)

**Format:** Plain text, one tweet per paragraph. Each tweet ≤280 chars. Designed for X (Twitter). Drop the first 12 into the composer; the rest are backup / pinned variants.

---

**1/ Hook (the number that hits)**

We paid $2,300/month for 4 sales tools that didn't talk to each other.

A reply would land in a rep's inbox but never update the CRM → next sequence email went out → prospect unsubscribed.

We got tired of stitching dashboards. So we built the alternative.

🧵👇

---

**2/ The problem**

B2B SaaS sales teams at $5M–$50M ARR pay $500–$1,200/seat/mo for:

• Outreach / Instantly for cold sequences
• HubSpot for CRM
• Userflow for onboarding
• Gmail + Slack for replies that didn't make it into the CRM

The seams are where deals die.

---

**3/ The insight**

Every seam is a handoff. Every handoff is a place a reply gets lost, a contact gets re-walked through onboarding they already saw, or a sequence fires when it shouldn't.

What if it was all one workspace?

---

**4/ What we shipped**

**BD AI** — multi-tenant outbound + onboarding in one Next.js workspace.

A contact goes: cold email → reply → onboarded customer, all in the same dashboard.

Live: https://bd-ai-lemon.vercel.app
Open-source: https://github.com/Mine-FNL/clinchflow-launchpad

---

**5/ Multi-step campaigns, reply-aware**

Build a sequence of steps with per-step delays.
Launch → contacts enrolled → `next_send_at` set → Vercel cron every 5 min.

Reply lands at your domain → Resend inbound webhook → match to outbound → pause every active enrollment for that contact.

No double-sends. No "why are you still emailing me" moments.

---

**6/ Onboarding flows that remember**

When a deal closes, you publish an onboarding flow scoped to the app.
Generate `/o/[token]` for the contact.
They open it, mark steps complete, no login required.

Progress is written automatically. CS doesn't re-walk them through steps they already saw.

---

**7/ Compliance is a feature, not a checkbox**

• Mailing address **required** before any campaign sends (CAN-SPAM)
• Per-contact `/u/[token]` unsubscribe in every email (GDPR Art. 21)
• Bounced / unsubscribed contacts auto-skipped
• Inbound replies + bounces pause every active enrollment

If you're not compliant, you can't send. Period.

---

**8/ Multi-tenant from day one**

Most sales tools assume one company = one team.

We assume one company = many products × many teams.

Agencies running 8 client products? Each gets a scoped workspace.
Multi-product SaaS? Each product registers as an app, billing + team management at the workspace level.

---

**9/ Production hardening (for the engineers)**

• HSTS 2y, X-Frame-Options DENY, strict CSP with per-request nonce (no `unsafe-inline`)
• Fail-fast env validation (clear errors instead of cryptic SDK crashes)
• Atomic claim-first cron (no double-sends on process crash)
• Signed webhooks (Svix)
• Vitest + coverage gate, ESLint clean, TS strict
• Sentry error monitoring (no-op when DSN unset)

---

**10/ What's NOT in the box (honest list)**

• LinkedIn + SMS send providers (abstraction in place; vendor selection pending)
• Billing (Stripe) — adding before we charge
• Public REST API — Q1 2027
• A/B testing on campaign steps — schema supports it, UI doesn't

We're pre-revenue. We're building the tool we wished we had.

---

**11/ The ask**

If you're running cold outbound at a B2B SaaS company, we have 6 design partner slots open.

90 days free in exchange for honest feedback.

Email founders@bd-ai.app with your stack + team size.

Or: star the repo. Stars are the distribution channel that compounds.

https://github.com/Mine-FNL/clinchflow-launchpad

---

**12/ The team + close**

2-person founding team. We've shipped and scaled SaaS before. We know the seams cost. We're building the alternative.

Live: https://bd-ai-lemon.vercel.app
Repo: https://github.com/Mine-FNL/clinchflow-launchpad
Email: founders@bd-ai.app

If this resonates — RT tweet 1. The signal matters.

---

## Backup variants

### Alt hook (problem-first)

We replaced Outreach + HubSpot + Userflow with one open-source workspace.

It's called BD AI. It's live. It's on GitHub.

The seam where deals die — reply in inbox but not in the CRM, prospect re-walked through onboarding they already saw — was costing us 30 minutes/day per rep.

We got tired. So we built.

---

### Alt hook (compliance-led)

Cold outreach compliance is broken.

• No mailing address in the footer (CAN-SPAM violation)
• Reply doesn't pause the sequence (recipient gets 4 more "just checking in" emails)
• Unsubscribe link goes to a 404 (GDPR violation)

We built BD AI so you literally can't send if you're not compliant.

---

### Alt hook (cost-led)

$2,300/month.

That's what we paid for 5 seats of Outreach + 5 seats of HubSpot + 1 Userflow workspace + a bunch of Slack channels that pretended to be CRMs.

We replaced it with one open-source Next.js app that does it all.

It's called BD AI. https://github.com/Mine-FNL/clinchflow-launchpad

---

### Alt hook (multi-tenant angle)

Most sales tools assume one company = one team.

We built BD AI assuming one company = many products × many teams.

If you're an agency running 8 client products, each gets a scoped workspace inside your account.
If you're a multi-product SaaS, each product registers as an app.

One bill. One dashboard. No seams.

---

### Pinned tweet (post-thread)

We're building BD AI — open-source outbound + onboarding for B2B SaaS.

Live: https://bd-ai-lemon.vercel.app
GitHub: https://github.com/Mine-FNL/clinchflow-launchpad

6 design partner slots open. Email founders@bd-ai.app.

---

## Image variants for the thread

For tweets 4, 5, 6, 8 — attach a 1200×675 screenshot from the live app:

- **Tweet 4 (What we shipped):** Dashboard overview screenshot, blur the user-specific data.
- **Tweet 5 (Reply-aware):** Campaign detail page with reply in the inbox.
- **Tweet 6 (Onboarding flows):** Public `/o/[token]` viewer screenshot.
- **Tweet 8 (Multi-tenant):** Org → Apps → Contacts tree visual.

Save these as `marketing/thread-screenshots/01-dashboard.png` etc. — generate via the image generation step (see `marketing/HERO_VISUAL.md`).
