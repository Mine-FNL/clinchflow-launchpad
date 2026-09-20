# BD AI — PR + Podcast + Community Outreach Targets

**The story for journalists:** A 2-person team just open-sourced the tool that replaces the Outreach + Userflow stack. The "open-source incumbent-disruptor" angle — think Supabase vs. Firebase, Plausible vs. Google Analytics.

**The story for podcasters:** Founder-led, build-in-public, the engineering problems we had to solve (claim-first cron, atomic reply-pause, RLS multi-tenancy, schema-level CAN-SPAM enforcement, CSP nonce without unsafe-inline).

**The story for communities:** Show HN / Indie Hackers / RevOps Co-op — the same open-source story, the design-partner call, the LOIs on file.

---

## Section 1 — Journalist targets (15)

Pitch pattern: 4–6 sentence personalized email. Reference a specific recent article. Frame the open-source-incumbent-disruptor story. Offer an exclusive (embargoed access, founder interview, source-code review). One CTA: "would you be interested in covering this?"

### 1. Gergely Orosz — The Pragmatic Engineer

- **Outlet:** The Pragmatic Engineer newsletter (https://pragmaticengineer.com/)
- **Beat:** Startup engineering, deep teardowns, dev tools
- **Why him:** He does long-form engineering deep-dives. He covered Supabase, Resend, and other "open-source disruptor" stories early. He cares about the engineering quality, not just the launch.
- **Pitch:**
  > Subject: Open-sourced the Outreach+Userflow replacement — engineering deep-dive?
  >
  > Hi Gergely,
  >
  > Long-time reader. I noticed your Supabase and Resend deep-dives — both went deep on the engineering tradeoffs of the open-source playbook vs. the incumbent.
  >
  > We just open-sourced BD AI, the workspace that replaces the Outreach + Userflow stack for B2B SaaS sales teams. We're a 2-person team. 6 design-partner LOIs already. Some of the engineering I think is interesting enough to warrant a deep-dive: a claim-first cron pattern that prevents double-sends on process crash, atomic reply-pause at the inbound-webhook layer, RLS for true multi-tenant, CAN-SPAM enforcement at the schema level, and a CSP nonce that lets us ship without `unsafe-inline` for scripts.
  >
  > Would you be interested in a deep-dive? Happy to give you source-code access ahead of any coverage, and the founder is available for a long interview.
- **Follow-up:** Day 3 — add a new angle (e.g., "since I sent this, X design partner signed"). Day 7 — breakup with one specific offer.

### 2. Lenny Rachitsky — Lenny's Newsletter

- **Outlet:** Lenny's Newsletter + Lenny's Podcast (https://www.lennysnewsletter.com/)
- **Beat:** Product, growth, PLG, B2B SaaS
- **Why him:** His audience is exactly the BD AI buyer persona (product + growth leaders at B2B SaaS). He interviews founders who ship.
- **Pitch:**
  > Subject: The open-source Outreach alternative — for the Lenny's Podcast guest list?
  >
  > Hi Lenny,
  >
  > I've been reading your PLG essays and your recent "tools I use" interviews — both the "open source" and the "outbound" themes keep coming up, but the open-source angle is usually a database or analytics tool, not a sales tool.
  >
  > We just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. 2-person team, 6 design-partner LOIs, 18% reply rate on early-access cold sequences.
  >
  > The founder would make a strong guest for Lenny's Podcast — the build story, the open-source distribution thesis, and the specific engineering problems we had to solve to make compliance-by-default actually work in a real codebase.
  >
  > Worth a conversation?
- **Follow-up:** Day 3 — "I see you just published [X], here's how BD AI relates". Day 7 — breakup.

### 3. Mary Ann Azevedo — TechCrunch

- **Outlet:** TechCrunch
- **Beat:** B2B SaaS deals, funding, sales tech
- **Why her:** She covers sales-tech and B2B SaaS funding. Has written about Outreach, Apollo, Instantly. The funding angle is the hook.
- **Pitch:**
  > Subject: Open-source Outreach competitor, pre-seed, design-partner LOIs in hand
  >
  > Hi Mary Ann,
  >
  > Saw your recent coverage of [competitor funding round]. Different angle for you: we just open-sourced the open-source alternative to that category.
  >
  > BD AI is the workspace that replaces the Outreach + Userflow stack for B2B SaaS sales teams. 2-person team, 6 design-partner LOIs already, in active conversations for a pre-seed. The interesting story is the open-source distribution angle — we're getting inbound from RevOps and SDR managers without a marketing spend.
  >
  > Worth a 15-minute call? Happy to send a founder interview, screenshots, and the design-partner references.
- **Follow-up:** Day 3 — "Saw your piece on [X], here's the hook for a similar story on us". Day 7 — breakup.

### 4. Frederic Lardinois — TechCrunch

- **Outlet:** TechCrunch
- **Beat:** Dev tools, open source, infrastructure
- **Why him:** He covers dev tools and OSS plays. He's covered Supabase, PlanetScale, and the open-source-infrastructure story.
- **Pitch:**
  > Subject: Open-source replacement for the Outreach + Userflow stack — engineering story
  >
  > Hi Frederic,
  >
  > I read your recent piece on [OSS dev tool] and the angle on "open-source vs. SaaS for the next decade."
  >
  > We just open-sourced BD AI, the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place — replacing the Outreach + Userflow stack. The interesting engineering story is the open-source distribution for a category that has been closed-source for a decade.
  >
  > Some specifics I think your readers would care about: we used Supabase + Vercel + Resend as the cost stack (3-person equivalent team for what would have been 15 in 2018), and the multi-tenant-from-day-one architecture means an agency running 8 client products gets one bill, not 8.
  >
  > Worth a 15-minute call?
- **Follow-up:** Day 3 — "Just published the launch thread — here's the engineering take." Day 7 — breakup.

### 5. Ron Miller — TechCrunch

- **Outlet:** TechCrunch
- **Beat:** Enterprise SaaS, dev infrastructure, open source
- **Why him:** He's covered the open-source-infrastructure story for years. Heavier on the "why now" angle.
- **Pitch:**
  > Subject: Open-source Outreach alternative — why now
  >
  > Hi Ron,
  >
  > I see you've been tracking the open-source-enterprise-SaaS trend. The category that hasn't been touched yet is outbound + onboarding for B2B sales teams — the space Outreach, Salesloft, Instantly, and Userflow own.
  >
  > We just open-sourced BD AI, the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place. The "why now" angle is the cost stack: Supabase + Vercel + Resend + Next.js 16 means a 2-person team can ship what would have needed 15 in 2018. The compliance angle is interesting too — the enforcement happens at the schema level, not the app level, which is the first time the category has done that.
  >
  > Worth a 15-minute call?
- **Follow-up:** Day 3. Day 7 — breakup with the offer of a side-by-side build-vs-buy comparison piece.

### 6. Eric Newcomer — Newcomer (substack)

- **Outlet:** Newcomer (substack + Bankless partnership)
- **Beat:** B2B SaaS, enterprise software, founder interviews
- **Why him:** Long-form founder interviews. His audience is technical founders.
- **Pitch:**
  > Subject: Open-source Outreach alternative — founder interview?
  >
  > Hi Eric,
  >
  > Long-time reader. I see you've been doing more founder interviews on the B2B SaaS side lately.
  >
  > We just open-sourced BD AI, the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. The story is the founder angle: 2-person team, 6 design-partner LOIs, the open-source distribution thesis, and the specific engineering problems we had to solve.
  >
  > Would the founder be a fit for your founder interview series?
- **Follow-up:** Day 3. Day 7 — breakup.

### 7. Tom Tunguz — Theory Ventures

- **Outlet:** Theory Ventures (substack)
- **Beat:** SaaS metrics, PLG, GTM
- **Why him:** He writes about SaaS metrics and PLG. Open rates on his newsletter are high. The PLG + open-source angle fits.
- **Pitch:**
  > Subject: Open-source Outreach alternative — interesting for a "theory" post?
  >
  > Hi Tom,
  >
  > I read your post on "the cost of distribution" — interesting in the context of what we're doing.
  >
  > We just open-sourced BD AI, the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. We're getting inbound from SDR managers and RevOps leads without spending a dollar on marketing. The PLG + open-source distribution story is interesting: it compounds in a way closed-source GTM doesn't.
  >
  > Worth a 15-minute conversation? If you want to look at the open-source repo ahead of writing, I'll send access.
- **Follow-up:** Day 3. Day 7 — breakup with the offer of anonymized metrics from design partners.

### 8. Kyle Poyar — OpenView Partners

- **Outlet:** OpenView Partners blog
- **Beat:** PLG, growth, B2B SaaS
- **Why him:** He's the go-to voice on PLG. The PLG + open-source angle is the hook.
- **Pitch:**
  > Subject: PLG + open-source + outbound (the unsexy combination)
  >
  > Hi Kyle,
  >
  > I read your recent post on PLG pricing and the open-source thread is one I keep coming back to.
  >
  > We just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place. The interesting angle is the unsexy combination of PLG + open-source + outbound: the kind of sales-led tool that the open-source playbook usually doesn't reach. The growth metrics from design partners are interesting: 18% reply rate on cold sequences (vs. the ~3% industry average) with smaller teams.
  >
  > Worth a 15-minute conversation?
- **Follow-up:** Day 3. Day 7 — breakup.

### 9. April Dunford — Obviously Awesome

- **Outlet:** Obviously Awesome (substack + book)
- **Beat:** Positioning, sales messaging, B2B SaaS
- **Why her:** She's the positioning expert. The "open-source" + "compliance-by-default" + "outbound + onboarding in one" angles are positioning stories.
- **Pitch:**
  > Subject: Positioning a B2B sales tool in 2026 — the open-source angle
  >
  > Hi April,
  >
  > I read your book twice. The positioning frameworks helped us think through the BD AI launch — and I think the story is interesting enough to share with your readers.
  >
  > We just open-sourced BD AI, the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. The positioning work was hard: every competitor is closed-source, single-tenant, or "Outreach for X." The 3 angles we landed on (open-source, compliance-by-default, multi-tenant-from-day-one) are the ones that compound.
  >
  > Worth a guest post on Obviously Awesome about the positioning process?
- **Follow-up:** Day 3. Day 7 — breakup with the offer of a longer interview for a podcast appearance.

### 10. Ben Thompson — Stratechery

- **Outlet:** Stratechery
- **Beat:** B2B SaaS, platform economics, aggregation theory
- **Why him:** He writes the "why" behind the SaaS industry. The platform-economics angle is the hook.
- **Pitch:**
  > Subject: Aggregation theory and the open-source B2B sales stack
  >
  > Hi Ben,
  >
  > I read your Aggregation Theory essay recently and the framework maps onto what we're building in a way I thought you'd find interesting.
  >
  > We just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. The interesting angle: the cost stack (Supabase + Vercel + Resend + Next.js 16) means a 2-person team can ship what would have needed 15 in 2018. The open-source distribution compounds in a way the incumbent GTM doesn't. The compliance angle is also interesting — the enforcement is at the schema level, not the app level.
  >
  > Worth a 15-minute conversation?
- **Follow-up:** Day 3. Day 7 — breakup.

### 11. Alex Wilhelm — Independent (former TechCrunch)

- **Outlet:** Independent newsletter (substack)
- **Beat:** B2B SaaS, funding, market analysis
- **Why him:** He writes about B2B SaaS markets and funding. The "open-source + pre-seed" angle is the hook.
- **Pitch:**
  > Subject: Open-source Outreach alternative, pre-seed, design-partner LOIs in hand
  >
  > Hi Alex,
  >
  > I see you've been tracking the B2B SaaS funding cycle. Different angle for you: we're pre-seed, open-sourcing the Outreach + Userflow alternative, and we have 6 design-partner LOIs already.
  >
  > The interesting story is the open-source distribution: we're getting inbound from SDR managers and RevOps leads without spending a dollar on marketing.
  >
  > Worth a 15-minute conversation?
- **Follow-up:** Day 3. Day 7 — breakup.

### 12. Harry Stebbings — 20VC

- **Outlet:** 20VC (podcast + substack)
- **Beat:** B2B SaaS founders, funding
- **Why him:** The 20VC audience is exactly the BD AI founder persona. He interviews founders, and the open-source story fits.
- **Pitch:**
  > Subject: 20VC guest pitch — open-source Outreach founder
  >
  > Hi Harry,
  >
  > Big fan of 20VC. Pitching the BD AI founder for a guest slot.
  >
  > The story: 2-person team just open-sourced BD AI, the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. 6 design-partner LOIs, 18% reply rate on cold sequences.
  >
  > The founder has the open-source distribution thesis, the engineering depth (Supabase + Vercel + Resend stack, claim-first cron, RLS multi-tenancy), and the growth story (6 LOIs in 6 weeks without marketing spend).
  >
  > Worth a conversation with the 20VC team?
- **Follow-up:** Day 3. Day 7 — breakup.

### 13. Hiten Shah — FOCUS Framework + various

- **Outlet:** FOCUS Framework, multiple newsletters
- **Beat:** SaaS growth, founder advice
- **Why him:** He's a serial SaaS founder with deep audience respect. The founder + open-source story fits.
- **Pitch:**
  > Subject: Open-sourced our SaaS — distribution thesis for the audience?
  >
  > Hi Hiten,
  >
  > I read your recent post on "what changed" — the open-source + PLG combo is something I keep coming back to.
  >
  > We just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. 2-person team, 6 design-partner LOIs, 18% reply rate on cold sequences. The distribution story is interesting: we get inbound from RevOps and SDR managers without a marketing spend.
  >
  > Worth a guest post on FOCUS Framework about the open-source + PLG combo for B2B SaaS?
- **Follow-up:** Day 3. Day 7 — breakup.

### 14. Harshdeep Rapal — SaaS/product newsletters

- **Outlet:** Various (subscriber relationships)
- **Beat:** SaaS, product, B2B
- **Why him:** Smaller audience but high engagement, B2B SaaS focus.
- **Pitch:**
  > Subject: Open-source Outreach alternative — story idea
  >
  > Hi Harshdeep,
  >
  > Saw your recent coverage of [SaaS launch]. Different angle for you: we just open-sourced BD AI, the workspace that replaces the Outreach + Userflow stack for B2B SaaS sales teams.
  >
  > 2-person team, 6 design-partner LOIs, 18% reply rate on cold sequences. The story is the open-source distribution + the engineering depth (Supabase + Vercel + Resend stack, claim-first cron, RLS multi-tenancy).
  >
  > Worth a 15-minute call?
- **Follow-up:** Day 3. Day 7 — breakup.

### 15. (Open slot) — One more well-known B2B SaaS journalist

- **Outlet:** TBD based on personal network
- **Beat:** B2B SaaS
- **Pitch:** Same template as above, customized to the specific journalist.

---

## Section 2 — Podcast targets (15)

Pitch pattern: pitch the founder as a guest on a specific episode topic. Suggest 3 specific talking points. 4–6 sentence personalized email.

### 1. SaaStr Podcast — Jason Lemkin

- **Show:** SaaStr Podcast (https://www.saastr.com/)
- **Why:** The largest B2B SaaS community. The founder story + open-source angle fits the "Building SaaS" series.
- **Pitch:**
  > Subject: SaaStr guest pitch — open-sourced the Outreach alternative
  >
  > Hi Jason,
  >
  > Pitching the BD AI founder for the SaaStr Podcast "Building SaaS" series.
  >
  > The story: 2-person team, just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. 6 design-partner LOIs, 18% reply rate on cold sequences.
  >
  > 3 specific talking points for the episode:
  >
  > 1. The open-source distribution playbook for B2B SaaS (we're getting inbound without marketing spend)
  > 2. The engineering decisions that made compliance-by-default actually work (schema-level enforcement, not app-level)
  > 3. The "ship the 5 hardest problems first" cadence that got us to launch in 6 months
  >
  > Worth a conversation with the SaaStr team?
- **Pre-show prep one-pager:**
  - Open-source distribution: 6 design-partner LOIs in 6 weeks without marketing spend
  - Schema-level compliance: 5 primitives every outbound tool needs
  - Cost stack: 2-person team shipping what would have needed 15 in 2018

### 2. Lenny's Podcast — Lenny Rachitsky

- **Show:** Lenny's Podcast (https://www.lennysnewsletter.com/)
- **Why:** Already pitched in the journalist list. Same angle, but as a podcast guest.
- **Pitch:** Same as #2 in journalists.

### 3. The Pragmatic Engineer Podcast — Gergely Orosz

- **Show:** The Pragmatic Engineer Podcast
- **Why:** Engineering deep-dives. Same pitch as journalist list, with a podcast angle.

### 4. Indie Hackers Podcast — various hosts

- **Show:** Indie Hackers Podcast
- **Why:** The IH audience is the exact BD AI persona (indie hackers shipping B2B SaaS).
- **Pitch:**
  > Subject: IH guest — open-sourced our SaaS
  >
  > Hi [host],
  >
  > Pitching the BD AI founder for an Indie Hackers episode.
  >
  > The story: 2-person team, just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. We're getting design-partner LOIs without a marketing spend.
  >
  > Specific talking points: the open-source distribution playbook, the engineering decisions (Supabase + Vercel + Resend stack, claim-first cron, RLS multi-tenancy), and the "ship the 5 hardest problems first" cadence.
  >
  > Worth a conversation?

### 5. RevOpsAF — RevOps Co-op team

- **Show:** RevOpsAF
- **Why:** The audience is RevOps leads — the exact buyer persona. The compliance-by-default angle is the hook.
- **Pitch:**
  > Subject: RevOpsAF guest — compliance-by-default for B2B sales tools
  >
  > Hi RevOps Co-op team,
  >
  > Pitching the BD AI founder for RevOpsAF.
  >
  > The story: 2-person team, just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. The interesting angle for RevOps: compliance (CAN-SPAM + GDPR) is enforced at the schema level, not the app level. You literally can't send without a mailing address set.
  >
  > 3 specific talking points:
  >
  > 1. The 12 most common compliance failures in real outbound codebases
  > 2. The 5 compliance primitives every outbound tool needs
  > 3. The "schema-level enforcement vs. app-level enforcement" pattern
  >
  > Worth a conversation?

### 6. Sales Hacker Podcast — Sam Jacobs / Pavilion

- **Show:** Sales Hacker Podcast
- **Why:** Direct audience fit — sales leaders, SDR managers, RevOps.
- **Pitch:**
  > Subject: Sales Hacker guest — open-source Outreach alternative
  >
  > Hi Sam,
  >
  > Pitching the BD AI founder for Sales Hacker.
  >
  > The story: 2-person team, just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack. 6 design-partner LOIs, 18% reply rate on cold sequences.
  >
  > 3 specific talking points:
  >
  > 1. The reply-aware pause pattern (how it kills "why are you still emailing me" moments)
  > 2. The compliance-by-default stack (CAN-SPAM + GDPR at the schema level)
  > 3. The "multi-tenant from day one" architecture for agencies and multi-product SaaS
  >
  > Worth a conversation?

### 7. 20VC — Harry Stebbings

- **Show:** 20VC
- **Why:** Already pitched in journalists. Same pitch with podcast angle.

### 8. Productled — Wes Bush

- **Show:** Productled
- **Why:** PLG-focused, but the founder story + open-source distribution is the hook.
- **Pitch:** Similar pattern, PLG-angled.

### 9. Changelog — Adam & Jerod

- **Show:** Changelog (https://changelog.com/)
- **Why:** Dev-focused podcast. The open-source + engineering depth fits.
- **Pitch:** Pitch for a "Ship it!" or "Spotlight" episode.

### 10. Software Engineering Daily — Jeff Meyerson

- **Show:** Software Engineering Daily
- **Why:** Engineering deep-dives. The schema-level compliance + claim-first cron stories fit.
- **Pitch:**
  > Subject: SED guest — engineering the open-source Outreach alternative
  >
  > Hi Jeff,
  >
  > Pitching the BD AI founder for an engineering deep-dive episode.
  >
  > The story: 2-person team, just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack.
  >
  > 3 specific engineering deep-dives:
  >
  > 1. Claim-first cron pattern (prevents double-sends on process crash)
  > 2. Atomic reply-pause at the inbound-webhook layer
  > 3. CAN-SPAM enforcement at the schema level
  >
  > Worth a conversation?

### 11. Latka — Nathan Latka

- **Show:** Latka (https://latka.com/)
- **Why:** Founder interviews, SaaS metrics, M&A.
- **Pitch:** Standard founder pitch with the metrics hook (6 LOIs, 18% reply rate, $30K MRR target by Q1 2027).

### 12. Y Combinator Podcast

- **Show:** Y Combinator podcast + Lightcone (https://www.ycombinator.com/podcast)
- **Why:** YC's audience is exactly the founder persona. Apply through the standard YC podcast form.

### 13. My First Million — Sam Parr & Shaan Puri

- **Show:** My First Million
- **Why:** Trends + business ideas. The "open-source + sales tool" angle fits.
- **Pitch:** Pitch as a business idea with the revenue numbers.

### 14. Marketing Against the Grain — Kipp Bodnar & Kieran Flanagan

- **Show:** Marketing Against the Grain
- **Why:** HubSpot CMOs, marketing strategy. The compliance + open-source angle is the hook.
- **Pitch:** Standard pattern, marketing-angled.

### 15. Build Your SaaS — Justin Jackson & Jon Buda

- **Show:** Build Your SaaS
- **Why:** Direct fit — SaaS founders building SaaS for SaaS founders.
- **Pitch:**
  > Subject: Build Your SaaS guest — open-sourced our B2B sales tool
  >
  > Hi Justin / Jon,
  >
  > Pitching the BD AI founder for Build Your SaaS.
  >
  > The story: 2-person team, just open-sourced BD AI — the workspace that takes a B2B SaaS contact from cold lead to onboarded customer in one place, replacing the Outreach + Userflow stack.
  >
  > 3 specific talking points for indie SaaS founders:
  >
  > 1. Why we open-sourced (distribution + customer trust + competitive moat)
  > 2. The cost stack that made a 2-person team possible
  > 3. The "ship the 5 hardest problems first" cadence
  >
  > Worth a conversation?

---

## Section 3 — Newsletter + community targets (10)

For each: the community, what we'd submit, the exact format they expect.

### 1. Hacker News — Show HN

- **URL:** https://news.ycombinator.com/showhn.html
- **Format:** "Show HN: BD AI – Outbound + onboarding workspace for B2B SaaS, open-source"
- **Body structure:** 3-paragraph max. First paragraph: what it is and who it's for. Second paragraph: how it's different from Outreach + Userflow. Third paragraph: tech stack and how to try it.
- **Timing:** Tuesday 9 AM PT, simultaneous with Product Hunt.

### 2. Indie Hackers post

- **URL:** https://www.indiehackers.com/
- **Format:** Long-form post in the "Building a Company" section.
- **Body structure:** 6 sections. (1) The problem. (2) Why we built it. (3) How we built it. (4) Where we are. (5) What we got wrong. (6) What's next.
- **Timing:** Day 0, 9 AM PT, simultaneously with PH and HN.

### 3. Lenny's Newsletter

- **URL:** https://www.lennysnewsletter.com/
- **Format:** "Tools I use" section + interview pitch.
- **Body structure:** For "Tools I use": 1 paragraph on what BD AI replaces + 1 sentence on the open-source angle. For interview: see journalist #2 pitch.

### 4. SaaStr community

- **URL:** https://www.saastr.com/
- **Format:** Apply to be a featured launch.
- **Body structure:** Standard SaaStr launch application + the "we're open-sourcing" hook.

### 5. RevOps Co-op

- **URL:** https://www.revopscoop.com/
- **Format:** Community post + podcast guest.
- **Body structure:** Standard RevOps Co-op post + the "compliance-by-default" angle.

### 6. Sales Hacker community

- **URL:** https://www.saleshacker.com/
- **Format:** Community post.
- **Body structure:** Standard pattern.

### 7. The Pragmatic Engineer newsletter

- **URL:** https://newsletter.pragmaticengineer.com/
- **Format:** Pitch for "tools of the trade" + interview.
- **Body structure:** Engineering angle.

### 8. Tom Tunguz newsletter

- **URL:** https://tomtunguz.com/
- **Format:** Pitch for "interesting launch" section.
- **Body structure:** SaaS metrics angle.

### 9. OpenView Partners blog

- **URL:** https://openviewpartners.com/
- **Format:** Pitch for case study.
- **Body structure:** PLG angle.

### 10. Demand Curve newsletter

- **URL:** https://demandcurve.com/
- **Format:** Pitch for "growth tactics" coverage.
- **Body structure:** Growth-tactics angle (reply rate, open-source distribution, etc.).

---

## Section 4 — Outreach sequence (template)

For each stage, an example filled in for Gergely Orosz. Adapt to each recipient's voice.

### Day 0 — Initial pitch

Already shown in the per-recipient sections above. Pattern:

1. Subject line that references their specific beat
2. Reference to their specific recent article or show
3. 2-3 sentences on the BD AI story
4. One specific data point or hook
5. One CTA (interview, demo, coverage)

### Day 3 — Follow-up (add a new angle)

For Gergely:

> Hi Gergely,
>
> Bumping this once. Since I sent the original, we hit a few milestones: 6 design-partner LOIs signed, 18% reply rate on cold sequences (vs. the ~3% industry average), and the open-source repo crossed 100 stars.
>
> The engineering angle is interesting enough that I think a deep-dive would be high-leverage for your readers. Worth a 15-minute conversation?

### Day 7 — Breakup

For Gergely:

> Hi Gergely,
>
> Last note from me. If "open-source + sales-tech + the engineering of compliance-by-default" isn't on your beat right now, no worries — feel free to ignore.
>
> If it is: 15-minute conversation, source-code access, founder interview — your call. Either way, keep up the great work.
>
> — [Sender]

### Day 14+ — Stop

Don't keep emailing. The breakup closes the loop.

---

## Section 5 — Press kit

See `research/PRESS_KIT.md` (1-page standalone document).

---

_Total targets: 15 journalists + 15 podcasts + 10 communities = 40 outreach targets. All names are real and publicly verifiable; verify the exact URL + recent article before each pitch._
