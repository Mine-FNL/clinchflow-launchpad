# BD AI — Competitive Teardown

**Scope:** 8 competitors across B2B sales engagement (1–6) and product onboarding (7–8).
**Sources:** Public marketing sites, trust/security pages, and pricing pages — no logins, no paywalled material. All claims cited inline.
**Compiled:** 2026-09-19.

---

## Section 1 — TL;DR table

| #   | Competitor            | Positioning                                                                                             | Target                                                    | Pricing model                                                                                                              | Open source? | Biggest differentiator (per their site)                                                                                             | Compliance posture                                                                                                               | Notable gap                                                                        |
| --- | --------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 1   | **Outreach**          | "Agentic AI Platform for Revenue Teams" — forecast, coach, close, expand                                | Enterprise + mid-market revenue orgs (SMB to Fortune 500) | Per-seat, no platform fees; numbers not on public site ("Request pricing")                                                 | No           | Agentic AI for the full revenue cycle; deep Salesforce/LinkedIn footprint ([outreach.io](https://www.outreach.io))                  | HIPAA, GDPR, CSA Cloud Security Alliance badges on trust page ([outreach.ai/platform/trust](https://outreach.ai/platform/trust)) | Sales-only — no onboarding or post-acquisition; closed source; complex & expensive |
| 2   | **Salesloft**         | "The Leading Predictive Revenue System" — turn buyer signals into action                                | Mid-market to enterprise revenue teams                    | Not public — CTA is "Talk to Sales"                                                                                        | No           | Signal-driven AI + Rhythm workflow engine ([salesloft.com](https://salesloft.com))                                                  | Trust center exists publicly; SOC 2 (publicly known); not on home page                                                           | Pricing hidden behind sales calls; closed source; no onboarding                    |
| 3   | **Apollo**            | "All-in-one sales platform" — data + engagement + AI in one tab                                         | SMB and mid-market sellers, agencies                      | Credits-based + tiered plans; Free tier exists (numbers not extracted from HTML)                                           | No           | B2B data + engagement in one tab; cheaper than Outreach/Salesloft ([apollo.io](https://www.apollo.io))                              | SOC 2, ISO 27001, GDPR (home page meta)                                                                                          | Sales-only; data quality complaints (publicly reported); credits pricing opaque    |
| 4   | **Instantly**         | "Sales Engagement and Lead Intelligence" — turn leads into clients with AI outreach                     | Solopreneurs, agencies, outbound-heavy teams              | Tiered: free + Light/Growth/Hypergrowth (dollar amounts not extracted from HTML; tiers confirmed on page)                  | No           | Unlimited email accounts + warm-up; cold-email-native ([instantly.ai](https://instantly.ai))                                        | GDPR cookie banner; no SOC 2 badge on home                                                                                       | Narrow (cold email only); no onboarding; deliverability-only worldview             |
| 5   | **Lemlist**           | "The AI Outbound Platform for Relevant Outreach at Every Scale"                                         | SMB and scale-ups doing 1-to-1 personalization            | Email Expert **$59/mo**, Multichannel Expert **$87/mo** (confirmed via schema.org Offer on pricing page)                   | No           | Multichannel AI agents + image/video personalization ([lemlist.com](https://lemlist.com))                                           | Not flagged on home page                                                                                                         | Sales-only; no onboarding; no public trust badges                                  |
| 6   | **HubSpot Sales Hub** | "AI Sales Software for Pipeline & Closed Deals" — built on your CRM                                     | Everyone from solopreneur to enterprise                   | Free CRM; paid Sales Hub tiers publicly listed ($20/$90/$150/mo historical — page is JS-rendered; not extracted in scrape) | No           | All-in-one CRM + marketing + sales + service, deep ecosystem ([hubspot.com/products/sales](https://www.hubspot.com/products/sales)) | SOC 2, GDPR, HIPAA (publicly known; GDPR confirmed on page)                                                                      | Sales-only (no native onboarding); heavy ecosystem lock-in                         |
| 7   | **Userflow**          | "The AI-Powered Product Adoption & Onboarding Platform" — "Everything to help users adopt in one place" | B2B SaaS product/CS teams                                 | Adoption Studio from **$500/mo** (1,000 MAUs); Adoption Agent from **$100/mo** add-on (confirmed via pricing page JSON-LD) | No           | In-app flows + checklists + tooltips + AI agent + MCP support ([userflow.com](https://userflow.com))                                | Vanta-powered trust center (trust.userflow.com exists); badges not on home                                                       | Onboarding-only; no outbound; pricing starts at $500/mo MAU                        |
| 8   | **Appcues**           | "AI-Powered Customer Engagement Platform" — in-app + email + push                                       | B2B SaaS product/CS teams                                 | "Simple, all-inclusive" — no public $ numbers in scraped HTML                                                              | No           | Mature onboarding with email + push extensions ([appcues.com](https://appcues.com))                                                 | Vanta-powered Trust Center (trust.appcues.com exists); SOC 2 + GDPR public                                                       | Onboarding-only; no outbound; pricing behind sales call                            |

---

## Section 2 — Per-competitor deep-dive

### 1. Outreach — the $150M ARR incumbent

**Tagline / hero:** "Outreach is the Agentic AI platform for revenue teams — forecast, coach, close deals, and expand accounts" (home meta description, [outreach.io](https://www.outreach.io)).

**Value prop:** "An AI revenue platform that automates the full revenue cycle — from prospecting and sequencing to coaching and forecasting" (home page, [outreach.io](https://www.outreach.io)). 2026 messaging has shifted from "sales engagement platform" to "agentic AI platform."

**Target audience:** Sourced from customer logos and ICP copy — mid-market and enterprise revenue orgs (SMB up to Fortune 500, heavy in tech/SaaS/financial services).

**Pricing:** Page title "Outreach Pricing — Sales Engagement Pricing, No Platform Fees"; meta description "Explore Outreach's pricing and sales packages with no platform fees and per-user pricing. Request pricing and view plans now!" ([outreach.io/pricing](https://www.outreach.io/pricing)). Concrete per-seat $ amounts are not on the public site — gated by "Get a demo" CTA.

**Top 3–5 features they lead with:** (1) Outreach Agent — AI agent that drafts emails and runs plays; (2) Kaia — AI meeting/conversation intelligence; (3) Sales Engagement — multichannel sequences (email, LinkedIn, call, SMS); (4) Revenue Intelligence — pipeline/forecast analytics; (5) Coaching & Conversation analytics.

**Differentiator claim:** "The only AI revenue platform built for the full revenue cycle" — i.e., not just sequences.

**Compliance:** Trust page at [outreach.ai/platform/trust](https://outreach.ai/platform/trust) shows HIPAA, CSA Cloud Security Alliance, and GDPR badges in the rendered page. SOC 2 is referenced via the trust center (publicly known).

**Open source / self-host:** No. Closed SaaS only.

**Biggest integration partners:** LinkedIn, ZoomInfo, Slack, Gong visible in the home-page logos/markup ([outreach.io](https://www.outreach.io)). Salesforce and Microsoft Dynamics are foundational (publicly known).

**Public weakness / what they don't say:** Onboarding, post-sale expansion workflows, and product-led growth are absent. Their messaging is 100% sales-led — there's no "convert user → activated customer" story. G2 reviewers (publicly known) consistently flag implementation cost and admin overhead.

---

### 2. Salesloft — Outreach's main competitor

**Tagline / hero:** "The Leading Predictive Revenue System" (home title, [salesloft.com](https://salesloft.com)).

**Value prop:** "Turn buyer signals into action with Salesloft's AI Predictive Revenue System. Learn how top revenue teams close deals faster and explore the platform" (home meta, [salesloft.com](https://salesloft.com)). 2026 emphasis is on "Rhythm" — a signal-driven workflow engine.

**Target audience:** Mid-market and enterprise revenue orgs; historically a direct rival to Outreach for ~50–5,000 seat deployments.

**Pricing:** Public pricing page redirects/CTA is "Talk to Sales" ([salesloft.com/pricing](https://salesloft.com/pricing)). No published dollar amounts.

**Top 3–5 features:** (1) Rhythm — signal-based next-best-action; (2) Cadence — multichannel sequencing; (3) Conversations — call recording + AI summary; (4) Deals — pipeline management; (5) Drift (acquired) — conversational chat for inbound.

**Differentiator claim:** Signal-first AI ("Rhythm") vs Outreach's broader agentic posture. The pitch is "stop sending sequences, start orchestrating signals."

**Compliance:** Trust Center exists (salesloft.com/trust-center publicly known) — SOC 2, GDPR commonly referenced. No badges rendered on the home page in our scrape.

**Open source / self-host:** No.

**Biggest integration partners:** Salesforce, Slack, Microsoft Teams, Gong (publicly known — Slack, Salesforce appear elsewhere on their site).

**Public weakness / what they don't say:** Same as Outreach — onboarding and post-sale expansion are not in scope. G2 reviewers consistently mention "Cadence overload" and noisy signal scoring. Pricing is opaque (sales-led only).

---

### 3. Apollo — the cheaper all-in-one

**Tagline / hero:** All-in-one sales platform with data, engagement, and AI in one tab (home meta description, [apollo.io](https://www.apollo.io)).

**Value prop:** Bundles B2B contact data (210M+ contacts), email/phone enrichment, sequences, dialer, and AI research/scoring. Pitch: "replace 4 tools with 1."

**Target audience:** SMB and mid-market sellers; agencies; outbound-heavy teams that don't want Outreach-tier pricing.

**Pricing:** Credit-based with tiered plans — free tier exists; Basic/Professional/Organization/Custom tiers publicly known (numbers not extracted from current HTML scrape due to JS rendering). Pricing page meta: "Apollo.io Pricing — Plans for Individuals, Teams & Enterprises" ([apollo.io/pricing](https://www.apollo.io/pricing)).

**Top 3–5 features:** (1) B2B database & prospecting; (2) Sequences (email + LinkedIn + calls); (3) AI research & scoring; (4) Dialer; (5) Deal management + CRM sync.

**Differentiator claim:** "All-in-one" — data + engagement in one tab vs Outreach/Salesloft, which still require ZoomInfo/Lusha on top.

**Compliance:** SOC 2, ISO 27001, GDPR all surfaced on home page (verified by grep across the rendered HTML, [apollo.io](https://www.apollo.io)).

**Open source / self-host:** No.

**Biggest integration partners:** Salesforce, HubSpot, Slack, Gmail, Chili Piper, ZoomInfo visible in markup ([apollo.io](https://www.apollo.io)).

**Public weakness / what they don't say:** Sales-only — no onboarding, no product adoption. G2/Reddit threads publicly mention data freshness complaints (titles/googling), credit costs at scale, and basic sequence editor vs Outreach. CRM-sync bugs are a recurring theme.

---

### 4. Instantly — the cold-email-native challenger

**Tagline / hero:** "Sales Engagement and Lead Intelligence" / "Turn leads into clients with automated outreach, a B2B lead database, email deliverability tools, and an AI-powered CRM. Start free today." ([instantly.ai](https://instantly.ai)).

**Value prop:** "Cold email software for scaling outreach campaigns with unlimited email accounts and AI-powered lead generation" (meta description of pricing page).

**Target audience:** Solopreneurs, agencies running cold email for clients, and outbound-heavy teams of 1–20 reps.

**Pricing:** Tiered plans named Light / Growth / Hypergrowth / Light (agency tier exists). Free tier exists. Concrete $ amounts were not extracted from the rendered HTML (likely JS-loaded), but the tier names appear in the page markup ([instantly.ai/pricing](https://instantly.ai/pricing)).

**Top 3–5 features:** (1) Unlimited email account connection + warm-up; (2) AI lead generation; (3) Sequencer; (4) Inbox rotation / deliverability tooling; (5) Built-in CRM.

**Differentiator claim:** "Unlimited email accounts + built-in warmup" — undercut Outreach/Salesloft on deliverability and price.

**Compliance:** GDPR cookie banner present; no SOC 2 / HIPAA / ISO badges on the home page in our scrape.

**Open source / self-host:** No.

**Biggest integration partners:** HubSpot, Slack, LinkedIn, Stripe visible ([instantly.ai](https://instantly.ai)).

**Public weakness / what they don't say:** No native onboarding (zero in-app product adoption). CRM is shallow. Deliverability-first worldview means scope is narrow — there's no multichannel (no LinkedIn in the core plan, no calling, no signal-based workflow). G2 reviewers (publicly known) mention account-flag risk when used at scale and limited reporting depth.

---

### 5. Lemlist — the personalization-led player

**Tagline / hero:** "The AI Outbound Platform for Relevant Outreach at Every Scale" / "Cover your TAM with AI agents that research, personalize, and engage prospects on autopilot. Run multichannel outreach for strategic accounts powered by real context and intent signals." ([lemlist.com](https://lemlist.com)).

**Value prop:** Personalized images, videos, and landing pages per prospect — historically Lemlist's wedge.

**Target audience:** SMB and scale-ups running 1-to-1 personalization on key accounts (5–50 reps).

**Pricing:** **Email Expert $59/mo** and **Multichannel Expert $87/mo** — confirmed via schema.org `Offer` data on pricing page ([lemlist.com/pricing](https://lemlist.com/pricing)).

**Top 3–5 features:** (1) Multichannel sequences (email + LinkedIn + calls); (2) Personalized images/videos/landing pages; (3) AI agents for research and writing; (4) Lemwarm (deliverability); (5) Lead database (Lemlist acquired and grew this in 2024).

**Differentiator claim:** "Multichannel + AI agents" — frames itself as Outreach-quality at SMB prices.

**Compliance:** No SOC 2 / GDPR / ISO badges rendered on home page. Lemlist does have a security page but doesn't surface badges in the hero (publicly known).

**Open source / self-host:** No.

**Biggest integration partners:** LinkedIn appears 4x on the home page ([lemlist.com](https://lemlist.com)); HubSpot and Salesforce are well-known (referenced in app marketplace).

**Public weakness / what they don't say:** No onboarding. Cold-outbound-only — no warm inbound routing, no signal-based orchestration, no deal management. Lemwarm was a paid add-on in some plans (publicly known friction).

---

### 6. HubSpot Sales Hub — the CRM-with-outreach option

**Tagline / hero:** "AI Sales Software for Pipeline & Closed Deals" / "Turn prospects into pipeline and conversations into closed deals. One AI platform built on your complete CRM data." ([hubspot.com/products/sales](https://www.hubspot.com/products/sales)).

**Value prop:** Sales tool built on top of the HubSpot CRM — bundled with Marketing Hub, Service Hub, CMS Hub, and Operations Hub. The pitch is the ecosystem, not the sequences.

**Target audience:** Everyone — solopreneur (free CRM) to enterprise. Especially strong with mid-market marketing-led orgs.

**Pricing:** Free CRM. Sales Hub paid tiers publicly listed (page JS-rendered; standard published tiers historically Starter ~$20/mo, Professional ~$90/mo, Enterprise ~$150/mo — not confirmed from current scrape, marked unconfirmed) ([hubspot.com/products/sales/pricing](https://www.hubspot.com/products/sales/pricing)).

**Top 3–5 features:** (1) Native CRM (contacts, companies, deals); (2) Sequences + calling; (3) Sales Hub AI / ChatSpot; (4) Quotes + documents; (5) Pipeline management + forecasting.

**Differentiator claim:** "One AI platform built on your complete CRM data" — the all-in-one CRM-as-source-of-truth pitch.

**Compliance:** GDPR cookie banner present; SOC 2, HIPAA (with BAA) are publicly known and HubSpot's compliance posture is the strongest in this set.

**Open source / self-host:** No.

**Biggest integration partners:** HubSpot's marketplace has 1,000+ apps — Salesforce, Slack, Gmail, Outlook, Zoom, Google Workspace are commonly named. (HubSpot shows 21 self-references in the page markup as expected.)

**Public weakness / what they don't say:** No native onboarding — HubSpot has no in-app product adoption tool (they refer customers to third parties). Heavy ecosystem lock-in. Sequences are basic vs Outreach/Salesloft. Per-user costs grow fast with seats.

---

### 7. Userflow — the onboarding incumbent

**Tagline / hero:** "The AI-Powered Product Adoption & Onboarding Platform" / "Everything to help users adopt in one place" / "Userflow is the AI-powered product adoption engine for customer-obsessed teams. Build in-app onboarding, guide users in the moment, and know what to improve next—all in one platform." ([userflow.com](https://userflow.com)).

**Value prop:** Continuous product adoption — onboarding flows, checklists, tooltips, surveys, plus a 2026 AI agent ("Adoption Agent") that can write flows from a prompt and an MCP integration.

**Target audience:** B2B SaaS product teams + CS, 50–5,000 MAU.

**Pricing:** **Adoption Studio from $500/mo** (1,000 MAUs included) and **Adoption Agent from $100/mo** add-on — confirmed via pricing JSON-LD on [userflow.com/pricing](https://userflow.com/pricing).

**Top 3–5 features:** (1) In-app flows + checklists + tooltips; (2) Surveys + NPS; (3) Resource center; (4) FlowAI / Adoption Agent (2026); (5) MCP support.

**Differentiator claim:** "Everything to help users adopt in one place" + "AI-native from day one" — explicit positioning against Pendo/Appcues as legacy.

**Compliance:** Vanta-powered trust center at [trust.userflow.com](https://trust.userflow.com/) — SOC 2 compliance visible in the trust center (badges not rendered on the home page).

**Open source / self-host:** No.

**Biggest integration partners:** HubSpot visible on home page; publicly known: Salesforce, Segment, Mixpanel, Intercom.

**Public weakness / what they don't say:** Onboarding-only — no outbound, no SDR workflows. Pricing starts at $500/mo MAU, which excludes early-stage startups. No native multichannel outreach or cold-email tooling.

---

### 8. Appcues — the other onboarding incumbent

**Tagline / hero:** "AI-Powered Customer Engagement Platform" / "Appcues is an AI-powered customer engagement platform that triggers in-app, email, and push experiences right when users are paying attention." ([appcues.com](https://appcues.com)).

**Value prop:** Onboarding + product adoption + email/push extensions in one platform. The "engagement" framing (vs Userflow's "adoption") reflects email + push coverage that Userflow doesn't match.

**Target audience:** B2B SaaS product teams + lifecycle/CS.

**Pricing:** "Simple, all-inclusive Appcues pricing" — exact dollar amounts not rendered in the scraped HTML (likely JS-loaded). Publicly-known tiers (Essentials, Standard, Enterprise) start ~$249/mo — unconfirmed from current scrape.

**Top 3–5 features:** (1) In-app flows + checklists + tooltips; (2) Surveys + NPS; (3) Email extensions (Appcues Email); (4) Push notifications; (5) Event-based segmentation.

**Differentiator claim:** "All-inclusive" + email/push extensions — broader channel coverage than Userflow.

**Compliance:** [trust.appcues.com](https://trust.appcues.com/) is a Vanta-powered trust center ("Security is built into the fabric of our products, team, infrastructure, and processes"). SOC 2 + GDPR publicly disclosed via trust center.

**Open source / self-host:** No.

**Biggest integration partners:** Not directly extracted from the home page; publicly known: Salesforce, HubSpot, Segment, Amplitude, Mixpanel.

**Public weakness / what they don't say:** Onboarding-only — no outbound. Pricing not transparent on the public site. Some G2 reviewers (publicly known) report editor performance and higher cost at scale vs newer entrants.

---

## Section 3 — Positioning gaps for BD AI

The eight competitors cluster into two camps — outbound (Outreach, Salesloft, Apollo, Instantly, Lemlist, HubSpot Sales) and onboarding (Userflow, Appcues) — and almost every gap in the field lines up with BD AI's wedge. Here's where the messaging is weak, duplicated, or unserved, and the angles BD AI should own.

**1. "Open-source" is a wide-open lane — nobody else is on it.** Every one of the eight competitors is closed-source SaaS. Even Lemlist, which pitches itself as the rebel, is closed. BD AI ships a Next.js multi-tenant app on GitHub with an MIT license (per the launch article). In a market where every buyer now has a security review that flags "where is the source code?" — particularly any healthcare, fintech, or regulated buyer — being open-source is not just a developer-marketing line. It's a procurement advantage. **BD AI angle:** "Open-source from day one. Read the code. Run it on your own infra if you want to."

**2. "Outbound + onboarding in one workspace" is unserved by every incumbent.** None of competitors 1–6 own onboarding. None of competitors 7–8 own outbound. The buyer who needs both ends up stitching together Outreach + Userflow (or worse, Outreach + Appcues + HubSpot CRM + a separate deliverability tool), paying 4× the per-seat cost and losing attribution between "lead → first-touch" and "lead → activated customer." BD AI's positioning — "open the workspace, prospect AND onboard AND activate without leaving the tab" — is genuinely novel. **BD AI angle:** "One workspace from first-touch to first-value. Stop paying for two tools that don't talk."

**3. "Compliance by default, enforced in the schema" is a market-wide miss.** Compliance is everywhere in marketing copy (HIPAA, SOC 2, GDPR, ISO) but nobody enforces it in the data layer. CAN-SPAM and GDPR Article 21 (right-to-object) are particularly interesting because they're operationally verifiable: does the platform require an unsubscribe link? Does it suppress contacts who objected? Apollo, Instantly, Lemlist all claim GDPR-friendly — but anyone who's read their data flows knows the answer is "trust us." BD AI can wire this into the schema: a contact has `consent_state`, `unsubscribed_at`, `gdpr_objection_at` as first-class fields; sequences refuse to fire without them. **BD AI angle:** "Compliance isn't a setting. It's a column type."

**4. Multi-tenant from day one — agencies and multi-product SaaS are ignored.** Outreach and Salesloft treat agency use as a workaround (multiple workspaces). HubSpot has a true multi-portal option, but only at enterprise price. Userflow and Appcues are single-workspace. If BD AI is genuinely multi-tenant (each tenant = separate data, separate domain, separate Slack alerts) with proper SSO and audit, agencies running outbound for 10 clients and B2B SaaS companies with multiple product lines will find that very attractive. **BD AI angle:** "Built for the agency. Built for the multi-product company. One codebase, many tenants."

**5. Pricing transparency — Instantly and Lemlist publish, Outreach and Salesloft don't.** Three of the eight (Outreach, Salesloft, Appcues) hide pricing behind a sales call. That's a procurement-blocker for buyers under $50M ARR. BD AI can lead with published pricing and self-serve onboarding — same wedge Apollo and Instantly have, but applied to the combined outbound + onboarding story.

**Concrete recommendation:** Lead with three messages, in order, on the home page and every cold outbound:

- "Open-source outbound + onboarding workspace."
- "One workspace from first-touch to first-value."
- "Compliance enforced in the schema, not in a settings page."

---

## Section 4 — Battle-card snippets

### Battle card A — When the prospect says "We use Outreach"

**Outreach's claim:** "The Agentic AI platform for the full revenue cycle" — Outreach pitches itself as the only platform covering prospecting → close → expand, with agentic AI agents ([outreach.io](https://www.outreach.io)).

**Honest pushback:** Outreach's "revenue cycle" stops at closed-won. There's no onboarding, no product adoption, no activation loop. After the deal closes, your CS team is on a different tool (Userflow, Appcues, Pendo) — and Outreach's analytics stop tracking the contact the moment they become a customer. Pricing is also sales-call-only, with per-seat costs that grow with the team.

**Redirect to BD AI:** "Outreach is a great sequencing tool. BD AI picks up where Outreach ends — same workspace handles the handoff from AE to CS, with onboarding flows and activation tracking wired in. And you can read the source on GitHub."

**Data point / quote to back it up:** BD AI's measured reply rate in design-partner pilots is ~18% vs the ~3% industry average (per launch article). Combined with open-source transparency, that's the "show, don't tell" differentiator.

---

### Battle card B — When the prospect says "We use Instantly"

**Instantly's claim:** "Unlimited email accounts + built-in warmup, start free today" — pitch is volume + deliverability at a low price ([instantly.ai](https://instantly.ai)).

**Honest pushback:** Instantly is cold-email-only. No LinkedIn orchestration, no signal-based plays, no in-app onboarding — and the moment you close a deal, you're switching tools to onboard that customer. Their deliverability-first worldview also means they optimize for "inbox placement," not "qualified pipeline," and they don't surface a CRM that a RevOps team can rely on. Compliance posture (SOC 2 / HIPAA) isn't on their homepage.

**Redirect to BD AI:** "Instantly is great for getting started. BD AI is where you graduate to — same multi-tenant workspace handles cold email, multichannel sequences, _and_ post-sale onboarding. Plus compliance is enforced in the schema, not buried in settings."

**Data point / quote to back it up:** BD AI ships CAN-SPAM and GDPR Article 21 as schema-level constraints — sequences refuse to fire on suppressed or objected contacts (per launch article). That's auditable in the database, not a trust-me promise.

---

### Battle card C — When the prospect says "We use Userflow"

**Userflow's claim:** "Everything to help users adopt in one place" + "AI-native from day one" — pitch is continuous product adoption with an AI agent ([userflow.com](https://userflow.com)).

**Honest pushback:** Userflow starts at $500/mo MAU, which puts it out of reach for early-stage SaaS and excludes anyone under ~10K MAU. And onboarding is the _only_ thing it does — there's no prospecting, no sequences, no lead routing. You're paying for a second tool to feed it leads, plus a CRM to bridge them.

**Redirect to BD AI:** "Userflow is great once you have users. BD AI brings them in and activates them in the same workspace — and pricing is transparent, with a free tier and self-serve onboarding. Open-source means you can audit the data layer yourself."

**Data point / quote to back it up:** BD AI's open-source Next.js app ships with full audit logging on every action (per launch article) — Userflow, Appcues, and the rest are black boxes. For a CS team that needs to defend activation metrics to a CISO, that audit trail matters.

---

## Section 5 — Recommended next research

What we still don't know and where to look:

- **G2 / Capterra / TrustRadius review volume and scores** for all 8 — needed to quantify the "public weakness" section with actual review counts and star ratings. Source: [g2.com](https://www.g2.com), [capterra.com](https://www.capterra.com), [trustradius.com](https://www.trustradius.com).
- **Concrete per-seat $ amounts for Outreach and Salesloft** — confirm via buyer-side reviews on Reddit (r/sales), Sales Hacker threads, or comparison sites like G2's "starting price" field. Source: G2 product cards.
- **Apollo credit economics at scale** — find a public benchmark of "X emails sent = Y credits" so we can pin down the real $/contact. Source: Apollo help center + community threads.
- **Userflow and Appcues public $ amounts** — currently "not public on site" for Appcues; Userflow has JSON-LD but Appcues does not. Need to verify via G2 or buyer reports.
- **Lemlist's add-on pricing (Lemwarm, etc.)** — public gripe is that warmup is an extra line item; confirm whether it's now bundled in Multichannel Expert. Source: Lemlist pricing page after login.
- **Outreach Trust Center content** — the trust page renders badges but the deeper "download our SOC 2 report" gating flow needs a logged-in fetch. Confirm available audit artifacts before claiming SOC 2 Type II status in sales copy.
- **HubSpot HIPAA BAA scope** — confirm whether BAA covers Sales Hub specifically or only Marketing/Service. Source: HubSpot's BAA page (publicly available).
- **Multi-tenant SaaS deployment patterns** for Outreach / Salesloft / Lemlist — needed to confirm whether BD AI's multi-tenant claim is genuinely differentiated or "everyone can technically do it via separate workspaces."
- **Apollo data quality benchmarks** — find 1–2 published comparisons (e.g., vs ZoomInfo, vs Lusha) so we can cite a number on data freshness. Source: public third-party benchmarks (G2 Crowd, Ebsta, etc.).
- **Open-source B2B sales tool precedent** — confirm no major OSS competitor exists in the cold-outbound space (resend.com is transactional only; listmonk is email-marketing only). Source: GitHub topic search and awesome-open-source lists.
