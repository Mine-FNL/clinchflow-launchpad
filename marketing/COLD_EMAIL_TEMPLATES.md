# BD AI — Cold Email Outreach Templates

**Audience:** B2B SaaS sales teams at $5M–$50M ARR. Three personas covered: Head of Sales, SDR Manager, RevOps Lead. Each persona gets a primary template, a follow-up, and a breakup.

**Voice:** Confident, peer-to-peer, no fluff. Every email has a specific ask. No "just checking in" or "circling back".

**Compliance:** Every email is signed with a real address (the sender's first name + company domain), a physical mailing address in the footer, and a one-click unsubscribe link. This is also what BD AI enforces by default.

---

## Persona 1: Head of Sales

### Email 1A — Cost angle

**Subject line A:** $2,300/mo for 4 tools that don't talk to each other

**Body:**

```
Hi {{first_name}},

Quick question — what's your SDR pod paying for Outreach + HubSpot + Userflow (or equivalent) right now?

I ask because we just open-sourced a workspace that does all three for one bill: bd-ai-lemon.vercel.app. The seam that always killed us was reply → CRM update → next sequence email. Replied contacts kept getting "just checking in" emails. We fixed that with reply-aware pausing at the inbound-webhook layer.

Multi-tenant from day one, so if you run multiple products, each gets a scoped workspace inside one account.

Live now, free to use: https://bd-ai-lemon.vercel.app
Open-source: https://github.com/Mine-FNL/clinchflow-launchpad

Worth a 15-minute look? If yes, I'll send a 3-minute Loom walkthrough tailored to {{company}}.

— [Sender]
   BD AI
   https://bd-ai-lemon.vercel.app

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

### Email 1B — Compliance angle

**Subject line B:** Your reply-pause logic is probably broken

**Body:**

```
Hi {{first_name}},

Worth a quick sanity check — does your current cold outbound tool pause every active enrollment when someone replies? Or does the next "just checking in" email go out 3 days later to a contact who's already replied?

That second scenario is the one that costs deals. We built BD AI specifically to fix it — reply lands at your sending domain, inbound webhook matches it to the most recent outbound, every active enrollment for that contact pauses. Same with bounces and unsubscribes.

Plus: CAN-SPAM mailing address required before any campaign sends. GDPR per-contact unsubscribe in every email. Compliance by default.

Live: https://bd-ai-lemon.vercel.app
Open-source: https://github.com/Mine-FNL/clinchflow-launchpad

If this resonates, reply "demo" and I'll send a 3-minute walkthrough.

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

### Follow-up 1

**Subject:** Re: [original subject] (or) The seam that costs deals

**Body:**

```
Hi {{first_name}},

Bumping this once. If "replace Outreach + Userflow with one open-source workspace" doesn't sound relevant right now, no worries — feel free to ignore.

If it does: 3-minute Loom walkthrough is one reply away.

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

### Breakup 1

**Subject:** closing the loop

**Body:**

```
Hi {{first_name}},

Last note from me. If BD AI isn't relevant for {{company}} right now, just reply "not now" and I'll stop. If timing's wrong but you want me to circle back in Q2, reply "Q2" and I'll calendar it.

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

---

## Persona 2: SDR Manager

### Email 2A — Rep productivity angle

**Subject line A:** 30 minutes/day per rep, gone

**Body:**

```
Hi {{first_name}},

Reps at B2B SaaS companies lose ~30 min/day stitching Outreach + HubSpot + Userflow dashboards. Replies that didn't make it into the CRM, contacts re-walked through onboarding they already saw, sequence emails that fire after a prospect replied.

We built BD AI to give that time back. One workspace, one bill, no seams. Reply-aware pausing, per-app onboarding flows, compliance built in. Open-source, multi-tenant.

Live: https://bd-ai-lemon.vercel.app

If your team is hitting the stitching wall, worth 15 minutes? I'll send a tailored walkthrough if you reply "yes".

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

### Email 2B — Specific pain angle

**Subject line B:** the Slack #sales-inbox channel

**Body:**

```
Hi {{first_name}},

Honest question — does your team still have a Slack channel that's effectively the de facto CRM for replies that didn't make it into the system?

We had one at [previous company]. Every Monday morning was 90 minutes of "did anyone reply to this thread last week". We got tired and built BD AI specifically to fix it — inbound replies land in the campaign inbox, mark the contact replied, pause sequences automatically. No more "where did this reply go".

Open-source. Multi-tenant. Self-hostable. Live now.

https://bd-ai-lemon.vercel.app

Worth a 15-minute look?

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

### Follow-up 2

**Subject:** Re: [original subject]

**Body:**

```
Hi {{first_name}},

Bumping once. If "give my reps 30 minutes/day back" isn't on your Q1 priority list, no worries.

If it is: reply "demo" and I'll send a 3-minute Loom.

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

### Breakup 2

**Subject:** wrong time?

**Body:**

```
Hi {{first_name}},

Last note. If SDR tooling consolidation isn't on {{company}}'s roadmap for 2026, just reply "not now" and I'll move on.

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

---

## Persona 3: RevOps Lead

### Email 3A — Stack consolidation angle

**Subject line A:** one CRM-style audit you can run in 10 minutes

**Body:**

```
Hi {{first_name}},

Quick one. If you ran an audit of every dollar {{company}} spends on the SDR pod's tooling stack, would Outreach + HubSpot + Userflow + (whatever your reply-triage is) consolidate into one bill without losing capability?

We built BD AI to be the answer to that audit. Open-source, multi-tenant, self-hostable. Every feature in the outreach + onboarding stack, plus compliance (CAN-SPAM / GDPR) wired in at the send layer.

Live: https://bd-ai-lemon.vercel.app
Schema + migrations: https://github.com/Mine-FNL/clinchflow-launchpad

Worth a 15-minute look from a RevOps perspective?

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

### Email 3B — Compliance + data angle

**Subject line B:** compliance is a feature, not a checkbox

**Body:**

```
Hi {{first_name}},

How much of your RevOps time goes to compliance guardrails for cold outbound? Mailing address in every footer, unsubscribe link working, bounced/unsubscribed contacts actually skipped, reply-pause logic tested after every sequence change?

We built BD AI so all of that is enforced at the send layer. You literally can't launch a campaign without a mailing address set. Every email carries a per-contact unsubscribe. Inbound replies pause every active enrollment automatically.

Open-source, so your security team can audit. Self-hostable, so you can keep contact data in your own Supabase project.

Live: https://bd-ai-lemon.vercel.app

If this resonates: 15 minutes, I'll walk through the schema + RLS policies.

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

### Follow-up 3

**Subject:** Re: [original subject]

**Body:**

```
Hi {{first_name}},

One bump. If stack consolidation isn't on your Q1 audit list, no worries.

If it is: reply "audit" and I'll send the 3-minute walkthrough.

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

### Breakup 3

**Subject:** closing the loop

**Body:**

```
Hi {{first_name}},

Last note. If RevOps tooling consolidation isn't on the {{company}} roadmap for the next 6 months, reply "Q3" or "later" and I'll calendar accordingly.

— [Sender]

   [Mailing address]
   [Unsubscribe link: /u/{{token}}]
```

---

## Operational notes

### Sending cadence

- **Day 0:** Email 1
- **Day 3:** Follow-up
- **Day 7:** Breakup
- **Day 14+:** No further emails. The breakup closes the loop.

If they reply, the sequence stops immediately. Never email someone who replied.

### List hygiene

- Never send to a role address (sales@, info@, hello@). Real-person addresses only.
- Verify the domain isn't on a suppression list before the first send.
- Honor every unsubscribe within 24 hours (CAN-SPAM).
- Honor every reply as an unsubscribe for that contact's BD AI workspace.

### Personalization tokens

- `{{first_name}}` — from the contact's first_name column
- `{{company}}` — from the contact's company column
- `{{token}}` — per-contact onboarding/unsubscribe token (auto-generated by BD AI)

### A/B testing suggestions

- **Subject lines:** Cost angle vs. compliance angle vs. pain angle. Pick the one that matches your list's known trigger.
- **CTA:** "Reply 'demo'" vs. "Reply 'yes'" vs. direct calendar link. Reply-based CTAs tend to convert higher with cold lists because they don't require a click.
- **Length:** Shorter (~80 words) vs. longer (~150 words). Longer tends to win for technical audiences (RevOps); shorter for time-poor executives (Head of Sales).

### Tracking

Tag every email by `campaign_id` (use a separate campaign per persona), `contact_id`, and `step_id`. BD AI's `messages` table tracks opens, clicks, replies, and unsubscribes via Resend webhooks. Use that to measure reply rate per persona + per subject line variant.
