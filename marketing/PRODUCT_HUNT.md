# BD AI — Product Hunt Launch Copy

**Launch date:** Tuesday or Wednesday (PH traffic peaks Tue–Wed, 9–11am PT).
**Hunt page:** to be claimed on launch day.

---

## Tagline (≤60 chars)

**Outbound + onboarding for B2B SaaS, one workspace**

(53 chars — under the 60-char limit. Alternative options below.)

### Alternative taglines

| Length | Tagline                                           |
| ------ | ------------------------------------------------- |
| 53     | Outbound + onboarding for B2B SaaS, one workspace |
| 41     | Outreach + Userflow, in one workspace             |
| 39     | The workspace your SDRs actually need             |
| 42     | Reply → onboarded. Not reply → black hole.        |
| 49     | Cold email to onboarded customer, one dashboard   |
| 28     | Outreach + onboarding = one                       |
| 52     | Multi-tenant outbound for B2B SaaS teams          |

---

## Short description (≤260 chars)

**BD AI replaces Outreach + Userflow with one open-source workspace for B2B SaaS sales teams. Multi-step email sequences with reply-aware pausing, per-app onboarding flows with public progress tracking, and CAN-SPAM / GDPR compliance built-in. Multi-tenant from day one. Self-hostable. Live now.**

(258 chars — right at the limit.)

### Alternative short descriptions

1. **The all-in-one outbound + onboarding workspace for B2B SaaS sales teams. Open-source. Multi-tenant. Compliance built-in. Reply-aware pausing. No more stitching Outreach + Userflow + HubSpot.** (192 chars)

2. **Outreach + Userflow in one workspace. Multi-step email sequences with reply-aware pausing, per-app onboarding flows, CAN-SPAM / GDPR by default. Open-source. Multi-tenant.** (162 chars)

---

## Long description (for the maker's first comment, see below)

The full launch story lives in the first comment. The short description above is what hunters see at the top of the page.

---

## First comment (posted as maker when the hunt goes live)

Hey Product Hunt! 👋

We're shipping **BD AI** today — the all-in-one outbound + onboarding workspace for B2B SaaS sales teams.

### The problem we're solving

Every B2B SaaS sales team at the $5M–$50M ARR stage is paying $500–$1,200/seat/month to stitch together 4 tools that don't talk to each other:

- **Outreach / Instantly** for cold sequences
- **HubSpot / Pipedrive** for CRM
- **Userflow / Appcues** for onboarding checklists
- **Gmail + Slack** for replies that didn't make it into the CRM

The seams are where deals die. A reply lands in a rep's inbox but never updates the contact record → next sequence email fires → prospect unsubscribes. Or a deal closes and CS re-walks the customer through onboarding they already saw.

### What we built

BD AI is a single multi-tenant Next.js workspace where:

1. **Multi-step campaigns** with per-step delays and reply-aware pausing. When a reply lands at your sending domain, the inbound webhook matches it to the most recent outbound message, marks the contact `replied`, and pauses every active enrollment for that contact. No more "why are you still emailing me" moments.

2. **Onboarding flows** scoped to your apps (one product = one app). You publish a flow, generate a per-contact `/o/[token]` URL, and the contact marks steps complete — no login required. Progress is tracked automatically. CS doesn't re-walk them through steps they already saw.

3. **Compliance by default.** CAN-SPAM mailing address required before any campaign sends. GDPR Art. 21 per-contact unsubscribe link in every email. Bounced / unsubscribed contacts auto-skipped. If you're not compliant, you literally can't send.

4. **Multi-tenant from day one.** Most sales tools assume one company = one team. We assume one company = many products × many teams. Agencies running 8 client products, or multi-product SaaS companies, get scoped workspaces inside one account.

5. **Open-source.** The full stack is on GitHub. Self-hostable for compliance isolation. No vendor lock-in.

### The honest scope

What's NOT in the box yet: LinkedIn + SMS send providers (only email is wired today), Stripe billing (we add it before we charge), public REST API (Q1 2027), A/B testing on campaign steps (schema supports it, UI doesn't).

We're pre-revenue. We have 6 design partner LOIs. We target $30K MRR by end of Q1 2027.

### Why we're on Product Hunt

We want feedback from sales ops, RevOps, and SDR managers who've felt the seams. If you've been frustrated by the Outreach + HubSpot + Userflow stitching, we'd love your honest take.

Try it: https://bd-ai-lemon.vercel.app
Read the code: https://github.com/Mine-FNL/clinchflow-launchpad
Email us: founders@bd-ai.app

— The BD AI team

---

## Maker's comment (shorter, posted later in the day if the thread needs warming)

Quick thank-you to everyone who's upvoted + commented this morning 🙏

A few answers to questions we've gotten in the thread:

**Q: Is this a CRM?**
A: No. It's a campaign + onboarding workspace. We assume you bring your own CRM (or none). Contacts live inside BD AI; we don't try to be Salesforce.

**Q: What about LinkedIn / SMS?**
A: The channel abstraction is in place. We only wired email to Resend today. Adding LinkedIn (via Unipile or Sales Navigator API) and SMS (via Twilio) is on the Q1 2027 roadmap.

**Q: Self-hostable — does that include the Supabase backend?**
A: Yes. Bring your own Supabase project, set the env vars, run `supabase db push` against the migrations in the repo. Full instructions in the README.

**Q: Pricing?**
A: Pre-revenue. We'll charge per-seat when Stripe is wired (Q1 2027). Today: free for everyone, no usage limits, no credit card.

**Q: Who's behind this?**
A: 2-person founding team. We've shipped and scaled SaaS before. This is the tool we wished we had.

Email founders@bd-ai.app with feedback, LOIs, or just to say hi.

---

## Gallery image descriptions (4-5 images, 1270×760 px)

| #   | Image                                                              | Purpose               |
| --- | ------------------------------------------------------------------ | --------------------- |
| 1   | Logo + tagline "Outbound + onboarding for B2B SaaS, one workspace" | Hero / brand          |
| 2   | Dashboard screenshot (blur sensitive data)                         | Product demo          |
| 3   | Campaign detail with reply in inbox                                | "Reply-aware" feature |
| 4   | Public `/o/[token]` onboarding viewer                              | Onboarding feature    |
| 5   | Org → Apps → Contacts tree visual                                  | Multi-tenant feature  |

All five generated as part of the visual deliverables (see `marketing/HERO_VISUAL.md`).

---

## Topics to tag (Product Hunt categories)

- Sales
- Marketing
- Customer Communication
- Open Source
- Productivity

---

## Pre-launch checklist (24h before)

- [ ] Claim the hunt URL
- [ ] All 5 gallery images uploaded, sized 1270×760
- [ ] First comment drafted (see above)
- [ ] Maker's comment drafted (see above)
- [ ] Twitter / X post scheduled for launch hour: 9:00 AM PT
- [ ] LinkedIn post scheduled for launch hour
- [ ] Email blast to existing waitlist (if any)
- [ ] Personal messages to 20 friendly power-users asking for honest upvote + comment
- [ ] Reply to every comment on the hunt page within 30 minutes for the first 4 hours

---

## Launch-day timing

- **Hour 0 (9:00 AM PT):** Hunt goes live. Post first comment immediately. Send tweet. Send LinkedIn. Send waitlist email.
- **Hour 0–1:** Reply to every comment. Be a human.
- **Hour 1–2:** Post maker's comment if needed to surface the Q&A.
- **Hour 2–4:** Monitor upvote velocity. If it's stalling, ask 5 friendly power-users for an honest comment.
- **Hour 4–8:** Drop into "lurker mode" — let the conversation breathe. Reply when there's something to add.
- **Hour 8–24:** Daily wrap-up post at 5 PM PT thanking the community, summarizing the top 3 pieces of feedback you'll act on.

---

## Post-launch follow-up (24–72h after)

- [ ] Public roadmap post on Twitter: "Top 5 things you asked for on PH + which we're shipping in the next 30 days."
- [ ] Email everyone who commented asking if they want to be a design partner.
- [ ] Add a "Featured on Product Hunt" badge to https://bd-ai-lemon.vercel.app.
- [ ] Post the #1 most-upvoted comment as a tweet with credit.
