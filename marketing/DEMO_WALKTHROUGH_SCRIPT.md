# BD AI — Demo Walkthrough Scripts

For: cold-outreach replies ("can I see a demo?"), design partner calls, and the first sales motion.

Three scripts:

1. **3-minute async Loom** (the default reply to "send me a demo")
2. **15-minute live demo** (for warm prospects on a call)
3. **5-minute product tour** (for podcast / conference talks)

All assume the live app at https://bd-ai-lemon.vercel.app is fully set up with a demo workspace.

---

## Script 1 — 3-minute async Loom (the default reply)

**Setup:** Single workspace at `/dashboard`. Pre-loaded with:

- 1 app: "Acme Outreach"
- 25 contacts (mix of new, contacted, replied, unsubscribed)
- 1 active campaign "Q1 SaaS founders" with 3 steps
- 1 onboarding flow "Welcome to Acme" with 4 steps
- 1 reply in the inbox from a demo contact

**Total runtime: ~3 minutes.**

### 0:00 — Hook (15s)

**Voiceover:** _"Three minutes. I'll show you how a contact goes from cold lead to onboarded customer inside one workspace."_

**Action:** Open the dashboard.

### 0:15 — The seam, demonstrated (30s)

**Voiceover:** _"Most teams use Outreach for cold, HubSpot for CRM, Userflow for onboarding. The seam is where deals die. Watch this."_

**Action:** Click into the demo contact "Sarah Chen" → show her contact record. Show she has a `replied` event in her history. Then click into the campaign "Q1 SaaS founders" → show her enrollment has `paused_at` set automatically.

**Voiceover:** _"Sarah replied. The reply came in via Resend Inbound. The webhook matched it to the most recent outbound message. Every active enrollment for Sarah paused. No more 'just checking in' emails."_

### 0:45 — Campaigns, in action (45s)

**Voiceover:** _"Campaigns are multi-step sequences. You build them as drafts, add ordered steps with delays, then launch."_

**Action:** Open the campaign → click "Steps" tab → show 3 steps with delays. Then click "Enrollments" → show the table of contacts with status, current_step, next_send_at.

**Voiceover:** _"Every 5 minutes a Vercel cron ticks. It claims due enrollments with an atomic update — so even if the cron process crashes mid-send, the next tick won't double-send the same email. Then it dispatches via Resend, logs the message, and advances."_

### 1:30 — Onboarding flows (45s)

**Voiceover:** _"When a deal closes, you publish an onboarding flow scoped to your app. You generate a per-contact URL. The contact opens it, marks steps complete. No login required."_

**Action:** Open "Welcome to Acme" onboarding flow → click "Share" → show the generated `/o/[token]` URL → open the URL in an incognito tab → show the public viewer → click "Mark complete" on step 1.

**Voiceover:** _"Progress is written automatically. CS doesn't re-walk them through steps they already saw."_

### 2:15 — Compliance, by default (30s)

**Voiceover:** _"Compliance isn't a checkbox here. CAN-SPAM mailing address is required before any campaign can send. Every email carries a per-contact unsubscribe link. Bounced and unsubscribed contacts auto-skip. Inbound replies and bounces pause every active enrollment."_

**Action:** Show the demo contact "Mike Johnson" with status `unsubscribed`. Show his enrollment has `unsubscribed_at` set. Then show a real outbound message in `/dashboard/inbox` with the footer containing the unsubscribe link.

### 2:45 — Multi-tenant, briefly (15s)

**Voiceover:** _"One workspace, many products. If you're an agency, each client gets a scoped workspace inside one account. If you're a multi-product SaaS, each product registers as an app."_

**Action:** Briefly show the app switcher in the sidebar.

### 3:00 — CTA

**Voiceover:** _"That's the 3-minute tour. It's live, it's free, and it's open-source on GitHub. Link in the description. If you want a 15-minute walkthrough tailored to your stack, reply to my email and I'll send a calendar link."_

**End card:** Logo + URL + GitHub link.

---

## Script 2 — 15-minute live demo (for warm prospects on a call)

Use this when a prospect replies to a cold email saying "yes, show me". Don't use the Loom version; the live one is interactive and they can ask questions.

### Minute 0–2 — Framing

**What to say:**

> "Before I show you the product, tell me about your current stack. What are you using for cold outbound? For CRM? For onboarding? Roughly how many seats? Roughly what does it cost per month?"

Take notes. Don't show the product until they finish. This is the most important part of the demo — you learn what to emphasize.

### Minute 2–4 — Map their pain to the product

**What to say:**

> "OK so based on what you said, the part of BD AI that'll save you the most time is [X]. Let me show you that first, then I'll do the full tour."

If they said Outreach + Userflow: lead with reply-aware pausing.
If they said HubSpot only: lead with the multi-channel sequencer.
If they said "we use spreadsheets": lead with the contact pipeline + CSV import.

### Minute 4–10 — Live product walkthrough

Customize to their pain. Use the same demo workspace as Script 1.

**Always show these 4 things:**

1. The seam (reply → enrollment pause)
2. The sequencer (build + launch a campaign in front of them, ~2 min)
3. The onboarding flow (publish + open the `/o/[token]` URL)
4. The compliance footer (the actual email that goes out, with the mailing address + unsubscribe link)

**Skip these unless they ask:**

- The diagnostics endpoint
- The settings page
- The team invites
- The branding (color, logo, send window)

### Minute 10–12 — Open the dashboard for them to drive

**What to say:**

> "OK, your turn. What would you want to see next?"

Common requests:

- "How do I import 5,000 contacts?" → show CSV import.
- "Can I A/B test subject lines?" → be honest: not yet, Q1 2027.
- "Does it integrate with Salesforce?" → no, but the schema is multi-tenant so a SFDC sync is a small build.
- "How much does it cost?" → free today, per-seat pricing Q1 2027, design partners get 50% off for life.

### Minute 12–14 — The close

**What to say:**

> "Three ways to go from here: (1) I'll send you a self-host setup link and a 30-minute office hours slot next week if you want to deploy it yourself; (2) you can sign up for the hosted version and I'll be your design partner contact for the first 30 days; (3) if now isn't the right time, no problem — I'll check back in 60 days. Which sounds right?"

### Minute 14–15 — Log the call

Within 5 minutes of hanging up:

- Log the call outcome in a `demo_calls` Supabase table.
- Send the promised follow-up email (or the "check back in 60 days" breakup).
- Update the prospect list with the new context.

---

## Script 3 — 5-minute product tour (for podcast / conference talks)

Built for a 5-minute speaking slot. Cinematic, not interactive.

### 0:00 — Hook (15s)

> "In the next 5 minutes, I'll show you the seam where deals die, and the open-source tool we built to fix it."

### 0:15 — The seam (45s)

> "Every B2B SaaS team at the $5M to $50M ARR stage pays $500 to $1,200 per seat per month to stitch together 4 tools that don't talk to each other. Outreach. HubSpot. Userflow. A spreadsheet. A Slack channel pretending to be a CRM."

> "The seam is where deals die. A reply lands in a rep's inbox, but the contact's record in the CRM doesn't update until someone manually logs it. So 3 days later, the next sequence email fires. The prospect unsubscribes. The rep has no idea why."

### 1:00 — Show the dashboard (60s)

> "BD AI is one workspace where the contact goes from cold lead to onboarded customer. This is the dashboard. [Click around.] Multi-step campaigns. Reply-aware pausing — when a reply lands, the inbound webhook matches it to the most recent outbound, every active enrollment for that contact pauses. Per-app onboarding flows with public progress tracking. CAN-SPAM and GDPR compliance built in at the send layer. Multi-tenant from day one — agencies running 8 client products get scoped workspaces inside one account."

### 2:00 — Show the reply-aware pause (60s)

> "Here's the part that matters most. [Open a contact.] This contact, Sarah, replied yesterday. Watch what happened to her enrollments. [Click into the campaign.] Her enrollment has `paused_at` set to the moment the reply landed. The next sequence email — step 3, scheduled for tomorrow — won't fire. [Open the inbox.] And here's the reply itself, sitting in the campaign inbox so the rep can see it without leaving the workspace."

### 3:00 — Show the onboarding flow (60s)

> "When a deal closes, you publish an onboarding flow scoped to the app. [Open the flow.] You generate a per-contact URL. [Click share.] This URL goes to the contact. They open it in their browser, mark steps complete — no login required. [Open the URL in an incognito tab.] CS doesn't re-walk them through steps they already saw."

### 4:00 — The production engineering (45s)

> "For the engineers: open-source on GitHub. Next.js 16. Supabase + RLS for true multi-tenant. Resend for email. Vercel cron for the sequencer — with a claim-first pattern that prevents double-sends on process crash. HSTS, strict CSP with per-request nonce — no `unsafe-inline` for scripts. 100 unit tests. Vitest coverage gate. Production-ready."

### 4:45 — CTA (15s)

> "Live at bd-ai-lemon.vercel.app. Open-source at github.com/Mine-FNL/clinchflow-launchpad. If you're a B2B SaaS team paying $500+ per seat per month for tools that don't talk to each other, try it. It's free."

### 5:00 — End

---

## Recording tips

- **For the Loom version:** Use a clean test workspace with anonymized data. Record at 1440×900. Speak at conversational pace. Don't script word-for-word — use the bullets above as a checklist. Loom auto-generates captions; review them before sharing.
- **For the live version:** Use a real workspace with real contacts (anonymized if needed). Have the `/o/[token]` URL pre-opened in an incognito tab. Have a "what to ask them" cheat sheet open in another tab so you remember to ask the framing questions.
- **For the talk version:** Memorize the first 15 seconds. Practice the transition at 1:00. Keep the live demo to under 60 seconds — pre-record the screen captures if possible, play them in the slide deck.

## Common objections + how to handle them

| Objection                                                                 | Response                                                                                                                                                                                  |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "We already use Outreach and it works fine."                              | "Outreach is great for the SDR side. The question is what happens between a reply and the customer being onboarded. That's the seam. Let me show you."                                    |
| "We're worried about deliverability — we tried Instantly and got burned." | "BD AI uses Resend, which has the best deliverability in the market right now. Plus the compliance is built in at the schema level — you literally can't send without a mailing address." |
| "Open-source? We need a real vendor with an SLA."                         | "You can host it yourself on your own Supabase, OR use our hosted version with the same SLA as any other SaaS. The open-source part means you're not locked in."                          |
| "How is this different from Apollo?"                                      | "Apollo is a sales intelligence + outreach tool. We don't do data. We do the seam between outreach and onboarding. Different focus."                                                      |
| "What about LinkedIn + SMS?"                                              | "Q1 2027. The channel abstraction is in place. Email is wired today. Want to be a design partner and shape the LinkedIn integration?"                                                     |
| "What if you guys shut down?"                                             | "Open-source. You can self-host. The whole codebase is on GitHub. We could disappear tomorrow and you'd keep working."                                                                    |
| "What does it cost?"                                                      | "Free today. Per-seat pricing Q1 2027. Design partners get 50% off for life if they sign by [date]."                                                                                      |
| "I need to think about it."                                               | "Of course. I'll send a follow-up in 2 weeks with the design partner slots. Want me to put it on the calendar now?"                                                                       |
