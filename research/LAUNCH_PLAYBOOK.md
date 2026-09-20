# BD AI — 30-Day Launch Playbook

Day-by-day action plan for the 30 days surrounding the BD AI public launch. Built for a 2-person founding team with no marketing hire yet. Most actions are < 30 minutes. Heavy days are marked **[HEAVY]** — block 2+ hours.

**Assumptions:**

- Launch day = Tuesday (best Product Hunt traffic)
- 2-person team: founder/CEO + founder/CTO
- No paid acquisition budget
- Existing waitlist: ~50 people (placeholder; replace with real)
- Existing social following: ~500 X followers, ~200 LinkedIn connections (placeholder; replace)

**Top-of-funnel target for end of 30 days:** 500 waitlist signups, 50 Product Hunt upvotes, 10 design partner LOIs, 3 paying customers.

---

## Phase 1: Pre-launch (Day -14 to Day -1)

### Day -14 (Tuesday)

- [ ] **Pick the launch date** (Tuesday, 3 weeks out). Put it in calendar.
- [ ] **Set up tracking** — PostHog / Plausible / GA4 on `bd-ai-lemon.vercel.app` with custom events: `signup`, `workspace_created`, `campaign_launched`, `contact_imported`, `pricing_viewed`. You'll need this from Day 1.
- [ ] **Stand up the waitlist** — single page at `/waitlist` with email + 1 question ("what's your biggest pain: outreach / onboarding / both"). Use BD AI's own `/o/[token]` or just a Supabase table. Goal: 200 signups by Day 0.

### Day -13 (Wednesday)

- [ ] **Build the waitlist referral loop** — share-link per signup, "unlock early access by referring 3 friends". Track in a `referrals` table.
- [ ] **Pull the existing prospect list** from `research/PROSPECT_LIST.csv`. Cross-reference with your network — anyone you know directly? Tag them `warm`.

### Day -12 (Thursday)

- [ ] **Write 3 short demo videos** (60s each) showing: (1) building a campaign, (2) reply-aware pausing in action, (3) onboarding flow. Use Loom. Save to `marketing/demos/`.
- [ ] **Open the GitHub repo for community contributions** — add a `CONTRIBUTING.md`, a `good first issue` label, and a Discord link in the README.

### Day -11 (Friday)

- [ ] **Set up the 5 design partner LOIs** — email 5 companies from the prospect list, target score 9-10, warm-tagged. Subject: "design partner for an open-source Outreach alternative". Goal: 3 signed by Day -7.
- [ ] **Draft the press kit** — already done in `research/PRESS_KIT.md`. Add 3 high-quality product screenshots from the live app.

### Day -10 (weekend)

- [ ] **Rest. Marketing launches are marathons.**

### Day -9 (Monday)

- [ ] **First 20 personal outreach emails** — use `marketing/COLD_EMAIL_TEMPLATES.md`, persona = Head of Sales, top 20 by priority score. Goal: 5 replies.
- [ ] **Post tweet 1/12 of the thread as a "coming soon" preview** with a blurred dashboard screenshot.

### Day -8 (Tuesday)

- [ ] **Follow up on the 20 outreach emails** that didn't reply.
- [ ] **Send the 20 design partner warm intros** — personal LinkedIn messages, not email.

### Day -7 (Wednesday)

- [ ] **Confirm Product Hunt launch slot** — book Tuesday 9 AM PT. Pre-stage all 5 gallery images.
- [ ] **First PR pitch** — email 5 journalists from `research/PR_TARGETS.md`, offer exclusive early access.

### Day -6 (Thursday)

- [ ] **Waitlist push #1** — tweet a "what's coming" thread (3 tweets, 1 demo video, link to waitlist). Goal: 50 new signups.
- [ ] **Indie Hackers post** — first IH post in the "Building BD AI" series. 3-paragraph intro.

### Day -5 (Friday)

- [ ] **Second 20 outreach emails** — different persona (RevOps Lead this time). Goal: 5 replies.
- [ ] **Final design partner confirmations** — 3 signed LOIs.

### Day -4 (weekend)

- [ ] **Pre-stage the PH launch page** — title, tagline, description, first comment, gallery. Don't submit yet.
- [ ] **Pre-stage the X thread** — 12 tweets, ready to paste in one go at 9 AM PT on launch day.

### Day -3 (Monday)

- [ ] **Waitlist push #2** — IH post #2, "The seam where deals die (with anonymized metrics from design partners)".
- [ ] **Pre-schedule the LinkedIn launch post** for Day 0, 9 AM PT.

### Day -2 (Tuesday)

- [ ] **Email the waitlist** — "Launching in 2 days. Here's what to expect. Forward to anyone who'd find this useful."
- [ ] **Pre-record the 90s explainer video** per `marketing/VIDEO_SCRIPT.md`. Upload to YouTube, set unlisted.

### Day -1 (Wednesday)

- [ ] **Final pre-flight check** — env vars in Vercel ✓, healthz returns 200, signup flow works end-to-end, robots.txt + sitemap.xml correct, security headers verified.
- [ ] **Pre-write the Day 0 thank-you tweet** (post 30 min after launch).
- [ ] **Pre-write the Day 1 retro tweet** (post Day +1 at 9 AM).
- [ ] **Sleep 8 hours.**

---

## Phase 2: Launch Day (Day 0)

### Day 0 — Tuesday, 9:00 AM PT — **[HEAVY]**

**9:00 AM PT — Product Hunt goes live**

- [ ] Submit the PH launch.
- [ ] Immediately post the first comment (the long one from `PRODUCT_HUNT.md`).
- [ ] Post tweet 1/12 of the X thread (with the hero visual).
- [ ] Post the LinkedIn launch article.
- [ ] Email the waitlist: "We're live. Here's the link. Forward to anyone who'd find this useful."
- [ ] Post IH #3: "We just launched BD AI. Here's what we learned in 6 months of building."

**9:00 AM – 10:00 AM PT — Hour 1 — be a human**

- [ ] Reply to every PH comment within 5 minutes. Even "looks cool" gets a "thanks, what would make you try it?" reply.
- [ ] DM 10 friendly power-users personally asking for an honest comment.

**10:00 AM – 12:00 PM PT — Hour 2–3**

- [ ] Post the maker's comment (the Q&A one) on PH.
- [ ] Tweet a "what's surprising so far" thread (3 tweets) with the first 3 hours of metrics.
- [ ] Reply to the top 5 most-engaged X replies.

**12:00 PM – 5:00 PM PT — Afternoon — breathe**

- [ ] Reply to remaining PH comments every 30 min.
- [ ] DM each design partner asking them to upvote + comment.
- [ ] Post the explainer video to LinkedIn with "behind the launch" context.

**5:00 PM PT — wrap**

- [ ] Post the "wrap" tweet: "Day 1 numbers: [X signups] / [Y PH upvotes] / [Z outbound replies]. Top 3 things you asked for: [...]"

### Day 0 — Founder energy budget

You will be tempted to refresh PH every 5 minutes. Don't. Set a timer for 30-minute check-ins. The launch is a sprint, not a vigil.

---

## Phase 3: Post-launch (Day +1 to Day +30)

### Day +1 (Wednesday)

- [ ] Post the retro tweet (pre-written): "24h after launching BD AI: [metrics]."
- [ ] Email everyone who commented on PH asking if they want to be a design partner.
- [ ] Post IH #4: "Day 1 post-launch retro — what we got wrong, what we got right."

### Day +2 (Thursday)

- [ ] First cold email follow-up to non-responders from the Day -9 / Day -5 outreach.
- [ ] Write the first "How we built X" technical blog post. (Already drafted in `marketing/LAUNCH_ARTICLE.md`? Adapt and ship.)

### Day +3 (Friday)

- [ ] Submit "Show HN" — different angle than PH, focus on the open-source story. Coordinate timing so they don't compete.
- [ ] Update `bd-ai-lemon.vercel.app` with a "Featured on Product Hunt" badge.

### Day +5 (Sunday)

- [ ] First weekly metrics review. 30 minutes. What worked? What didn't? Adjust next week's plan.

### Day +6 (Monday) — **[HEAVY]**

- [ ] Ship the highest-voted PH comment feedback as a real fix. Tweet about it.
- [ ] Send the first outbound to 20 NEW prospects (not on the original list) — second persona variant.

### Day +7 (Tuesday)

- [ ] Post the Week 1 wrap tweet.
- [ ] First podcast guest appearance goes live (if booked). Cross-post to X / LinkedIn.

### Day +10 (Friday)

- [ ] Second weekly metrics review.
- [ ] First design partner check-in call (1 hour, all 3 partners together if possible).

### Day +14 (Tuesday) — **[HEAVY]**

- [ ] Publish the first of 5 SEO articles from the calendar in `research/SEO_KEYWORDS.md`. Pick a "quick win" — should rank in 2–4 weeks.
- [ ] Submit to 5 directories: Open Source Hero, SaaSHub, ProductHunt "shipping" page, OpenLauncher, BetaList.

### Day +15 (Wednesday)

- [ ] Second cold email follow-up to non-responders.
- [ ] Second PR pitch batch to journalists who didn't reply.

### Day +18 (Saturday)

- [ ] Third weekly metrics review. Bigger retro: 30-day plan on track?

### Day +20 (Monday)

- [ ] Ship the second SEO article.
- [ ] Apply to speak at 3 conferences: SaaStr Annual, MicroConf, OpsStars. Use the talk proposal template below.

### Day +21 (Tuesday)

- [ ] Post the "3 weeks in" retro. Real numbers, real lessons.

### Day +24 (Friday)

- [ ] Fourth weekly metrics review.
- [ ] Open the first 3 design partner LOIs to conversion: 50% off for life if they sign by Day +30.

### Day +28 (Tuesday)

- [ ] Ship the third SEO article.

### Day +30 (Friday) — **[HEAVY]**

- [ ] 30-day retro. What worked, what didn't, what changes. Public tweet thread + private Notion doc.
- [ ] Refresh the 30-day plan for the next 30.
- [ ] First paying customer closes (target).

---

## Phase 4: Ongoing (Day +31 onwards)

This playbook ends at Day 30 but the rhythm continues:

- **Weekly:** Metrics review (Friday). Adjust next week's plan.
- **Bi-weekly:** One new SEO article published. One new PR pitch batch.
- **Monthly:** One podcast guest appearance. One conference talk submission. One community post (IH / HN / Reddit).
- **Quarterly:** Major release + big campaign (Black Friday in Q4, New Year in Q1, etc.).

---

## Energy budget per week (realistic for 2 founders)

| Day       | Founder 1 (CEO)           | Founder 2 (CTO) |
| --------- | ------------------------- | --------------- |
| Monday    | 2h marketing              | 4h product      |
| Tuesday   | 2h marketing + 1h podcast | 4h product      |
| Wednesday | 2h outreach               | 4h product      |
| Thursday  | 1h metrics + 2h content   | 4h product      |
| Friday    | 1h metrics + 1h retro     | 4h product      |
| Weekend   | OFF                       | OFF             |

**Total marketing time: ~13h/week from CEO + ~2h/week from CTO (mostly reviews + replies).** Sustainable. Not a full-time marketing hire, but enough to compound.

If the CEO can't sustain 13h/week, hire a part-time GTM contractor at the $5K MRR milestone.

---

## Metrics to track weekly

| Metric                                    | Where               | Target by Day 30  |
| ----------------------------------------- | ------------------- | ----------------- |
| Waitlist signups                          | PostHog + Supabase  | 500               |
| Active workspaces (signed up + onboarded) | Supabase            | 50                |
| Campaigns launched                        | PostHog event       | 25                |
| Contacts imported                         | PostHog event       | 5,000             |
| Product Hunt upvotes                      | PH                  | 100               |
| Product Hunt rank at end of day 1         | PH                  | Top 10 of the day |
| Design partner LOIs                       | Notion              | 10                |
| Paying customers                          | Stripe (when wired) | 3                 |
| MRR                                       | Stripe              | $1,000            |
| GitHub stars                              | GitHub              | 250               |
| X followers                               | X                   | 1,500             |
| Domain rating (SEO)                       | Ahrefs              | 15+               |

---

## Conference talk proposal (use for SaaStr / MicroConf / OpsStars)

**Title:** "The seam where deals die: how we open-sourced the Outreach + Userflow stack"

**Abstract (200 words):**

> Every B2B SaaS sales team at the $5M–$50M ARR stage pays $500–$1,200/seat/month to stitch together 4 tools that don't talk to each other. The seam is where deals die. A reply lands in a rep's inbox but never makes it into the CRM. The next sequence email goes out 3 days later to a prospect who's already replied. They unsubscribe. The rep has no idea why.
>
> We open-sourced BD AI to fix this. One workspace: cold outbound, reply-aware pausing, per-app onboarding flows, CAN-SPAM / GDPR compliance built in at the send layer. Multi-tenant from day one. Self-hostable.
>
> This talk is the build story: how a 2-person team shipped a production-grade multi-tenant SaaS in 6 months on a $0 marketing budget, the open-source distribution strategy that works for dev tools in 2026, and the 5 hard engineering problems we had to solve (claim-first cron to prevent double-sends, atomic reply-pause at the webhook layer, RLS for true multi-tenant, CAN-SPAM enforcement at the schema level, and a CSP nonce that doesn't require unsafe-inline).
>
> For founders shipping dev tools, RevOps leads considering a build-vs-buy, and engineers curious about the modern Supabase + Vercel + Resend stack.

**Audience takeaways:**

1. A repeatable pattern for the "claim-first cron" race that breaks most outbound systems.
2. The 3 schema decisions that make CAN-SPAM enforcement impossible to forget.
3. How to ship a multi-tenant SaaS without a dedicated infra hire.

---

## What to cut if you run out of time

- **Cut:** Twitter thread. Use LinkedIn + IH + HN instead.
- **Cut:** Demo videos. Use the AI-generated teaser (`marketing/TEASER.mp4`).
- **Cut:** Podcast guesting for the first 30 days. Only do this if you have a host in your network who books you.
- **Don't cut:** The 3 design partner LOIs. Those are the lifeline for the first 90 days.
- **Don't cut:** Waitlist referral loop. Cheap to set up, compounds.
- **Don't cut:** The first 20 cold outreach emails. Nothing replaces founder-led sales in the early days.

---

## What to do if launch is slow

If Day 0 ends with < 50 PH upvotes and < 100 signups:

1. **Don't panic.** Most successful SaaS launches are slow starts. Linear's first Show HN got 80 upvotes.
2. **Post a "honest metrics" tweet** at 5 PM. Authenticity wins more than the polished launch.
3. **DM 20 PH commenters personally.** "Saw your comment — what's the one thing that would make you try it?"
4. **Resubmit Show HN on Day +3** with a different angle: "We built the open-source alternative to Outreach. Here's why."
5. **Skip the Day +1 retro.** Don't post a "rough day" tweet. Go to Day +2 with the cold email follow-ups.

If Day 7 ends with < 200 signups, it's time to re-evaluate the ICP. The problem isn't marketing; it's product-market fit. Talk to the people who DIDN'T sign up.
