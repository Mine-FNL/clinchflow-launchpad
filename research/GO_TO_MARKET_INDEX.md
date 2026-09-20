# BD AI — Go-to-Market Index

Everything you have to launch, position, sell, and grow BD AI. Two directories: `marketing/` (copy + visuals) and `research/` (analysis + targets + playbooks).

This is the index. Read top-down, in order, before the launch.

---

## 1. Strategic positioning (read first)

These three documents are the foundation. Every other asset in this index builds on them.

| File                               | What it is                                                                                       | Why it matters                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| `marketing/LAUNCH_ARTICLE.md`      | The canonical 1,800-word BD AI story — problem, thesis, product, why open-source, what's missing | Source of truth for all other copy. Read first.  |
| `research/COMPETITIVE_TEARDOWN.md` | Deep-dive on Outreach, Salesloft, Apollo, Instantly, Lemlist, HubSpot Sales, Userflow, Appcues   | Tells you where BD AI can win and where it can't |
| `research/SEO_KEYWORDS.md`         | 88 keywords across 4 topic clusters + 30-article content calendar + 20 link targets              | Tells you what to write for the next 6 months    |

## 2. Launch assets (use these for the actual launch)

| File                                         | Use on                                     | Distribution channel                |
| -------------------------------------------- | ------------------------------------------ | ----------------------------------- |
| `marketing/INVESTOR_ONE_PAGER.docx`          | Day +3 (after the launch settles)          | Email to 20 warm investors          |
| `marketing/LAUNCH_ARTICLE.md`                | Day -2 (preview) + Day +2 (full)           | dev.to, Medium, /blog, IH           |
| `marketing/TWEET_THREAD.md`                  | Day 0, 9:00 AM PT                          | X / Twitter                         |
| `marketing/PRODUCT_HUNT.md`                  | Day 0, 9:00 AM PT                          | producthunt.com                     |
| `marketing/COLD_EMAIL_TEMPLATES.md`          | Day -9 to Day +7                           | Personal email to 100 prospect list |
| `marketing/VIDEO_SCRIPT.md`                  | Pre-Day 0                                  | Film + upload 60–90s explainer      |
| `marketing/DEMO_WALKTHROUGH_SCRIPT.md`       | Day -3 (record Loom) + every prospect call | Loom + live calls                   |
| `marketing/COMPLIANCE_REPORT_LEAD_MAGNET.md` | Day -7 (build landing page)                | PDF download behind email gate      |

## 3. Visual assets

| File                            | Dimensions   | Use                                                    |
| ------------------------------- | ------------ | ------------------------------------------------------ |
| `marketing/HERO_VISUAL.jpg`     | 2752×1536    | Landing page hero, social cards, deck cover            |
| `marketing/INFOGRAPHIC.jpg`     | 1792×2400    | Sales decks, blog, LinkedIn carousels                  |
| `marketing/VIDEO_THUMBNAIL.jpg` | 2752×1536    | YouTube / X video thumbnail                            |
| `marketing/TEASER.mp4`          | 1366×768, 6s | Sample teaser — extend to 60–90s via `VIDEO_SCRIPT.md` |

## 4. PR + podcast + community targets

| File                     | Targets                                                                     | Use                               |
| ------------------------ | --------------------------------------------------------------------------- | --------------------------------- |
| `research/PR_TARGETS.md` | 15 journalists + 15 podcasts + 10 communities, each with personalized pitch | Day -7 to Day +14, email outreach |
| `research/PRESS_KIT.md`  | 1-page press kit (boilerplate, facts, quotes, logo rules)                   | Send with every PR pitch          |

## 5. Cold outreach (the first 100 prospects)

| File                                | What it is                                                                  | Use                                         |
| ----------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------- |
| `research/PROSPECT_LIST.csv`        | 100 specific companies with named decision-makers, sorted by priority score | Day -9 to Day +30, personalized cold emails |
| `research/PROSPECT_LIST_SOURCES.md` | Public sources for every CSV row                                            | Verify before sending                       |

## 6. The 30-day plan

| File                          | What it is                                                                                                                 |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `research/LAUNCH_PLAYBOOK.md` | Day-by-day action plan for Day -14 to Day +30, with energy budget, metrics targets, and what to cut if you run out of time |

## 7. Deploy / production

| File                  | What it is                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| `DEPLOY_HANDOFF.md`   | Step-by-step Supabase + Resend + Vercel env-var setup, smoke-test walkthrough, custom domain swap |
| `SECURITY.md`         | Security model + auth boundary table + threat model                                               |
| `marketing/README.md` | Marketing assets index + re-render instructions + distribution sequence                           |

## 8. The standard distribution sequence

| Day              | Channel                                                 | Asset                                                       |
| ---------------- | ------------------------------------------------------- | ----------------------------------------------------------- |
| Day -14          | PostHog / Plausible / GA4 set up                        | —                                                           |
| Day -14          | Pick launch date + stand up waitlist                    | `LAUNCH_PLAYBOOK.md`                                        |
| Day -11          | First 5 design partner LOIs                             | `PROSPECT_LIST.csv` (Tier 1)                                |
| Day -9           | First 20 cold emails                                    | `COLD_EMAIL_TEMPLATES.md` (Head of Sales)                   |
| Day -7           | First 5 PR pitches                                      | `PR_TARGETS.md` (top 5)                                     |
| Day -7           | Compliance report landing page live                     | `COMPLIANCE_REPORT_LEAD_MAGNET.md`                          |
| Day -3           | Waitlist email + IH post + LinkedIn pre-launch          | `LAUNCH_ARTICLE.md`                                         |
| Day -2           | Waitlist "launching in 2 days" email                    | —                                                           |
| Day 0, 9 AM PT   | Product Hunt + X thread + LinkedIn + IH                 | `PRODUCT_HUNT.md` + `TWEET_THREAD.md` + `LAUNCH_ARTICLE.md` |
| Day 0, afternoon | First 20 follow-ups + DM 10 power users                 | `COLD_EMAIL_TEMPLATES.md`                                   |
| Day +1           | PH retro tweet + first investor outreach                | `INVESTOR_ONE_PAGER.docx`                                   |
| Day +2           | Second cold email follow-up + first technical blog post | `LAUNCH_ARTICLE.md` (adapted)                               |
| Day +3           | Show HN + first SEO article                             | `SEO_KEYWORDS.md` (quick-win #1)                            |
| Day +7           | Week 1 wrap + first podcast guest appears               | `PR_TARGETS.md`                                             |
| Day +14          | Second SEO article + first 5 directory submissions      | `SEO_KEYWORDS.md` (quick-win #2)                            |
| Day +30          | 30-day retro + 3 paying customers (target)              | `LAUNCH_PLAYBOOK.md`                                        |

## 9. Energy budget (realistic for 2 founders)

| Week                  | Founder/CEO             | Founder/CTO                 |
| --------------------- | ----------------------- | --------------------------- |
| Pre-launch (2 weeks)  | 15h/week marketing      | 4h/week review              |
| Launch week           | 25h/week (front-loaded) | 15h/week (on-call for prod) |
| Post-launch (3 weeks) | 13h/week                | 4h/week                     |

If the CEO can't sustain 15h/week, hire a part-time GTM contractor at the $5K MRR milestone.

## 10. What success looks like at Day 30

| Metric                                       | Target |
| -------------------------------------------- | ------ |
| Waitlist signups                             | 500    |
| Active workspaces (signed up + onboarded)    | 50     |
| Campaigns launched                           | 25     |
| Product Hunt upvotes                         | 100    |
| Design partner LOIs                          | 10     |
| Paying customers                             | 3      |
| MRR                                          | $1,000 |
| GitHub stars                                 | 250    |
| SEO: 3 articles ranking page 1 for long-tail | yes    |
| Investor LOIs received                       | 3      |

If you're hitting 70% of these by Day 30, you're on a healthy trajectory. If you're at 30% or less, the ICP needs adjustment — talk to the people who didn't sign up before spending more on marketing.

## 11. What to cut if you run out of time

Order of cuts (least to most valuable):

1. ❌ Podcast guesting (replace with the Loom demo)
2. ❌ Conference talk submissions (do these in month 2)
3. ❌ Comparison-bait SEO articles (do these in month 2)
4. ❌ Compliance report PDF (use the markdown version as a blog post)
5. ❌ Investor outreach (do this in month 2)
6. ❌ **Don't cut:** The first 20 cold emails. Nothing replaces founder-led sales.
7. ❌ **Don't cut:** The first 5 design partner LOIs. The lifeline for the first 90 days.
8. ❌ **Don't cut:** The Product Hunt launch. One day of front-loaded effort, compounds forever.
9. ❌ **Don't cut:** The launch article. The single highest-leverage piece of content you'll write.

## 12. How to add to this index

When you produce new assets (after-launch), drop them in the appropriate directory and add a row to the relevant section here. The next person to launch a product from this index will thank you.

Specifically, add to:

- `marketing/` for any customer-facing copy, visual, or video
- `research/` for any analysis, target list, or playbook
- The repo root for deploy / security / governance docs

Keep file names in `snake_case.md` (or `snake_case.jpg` / `snake_case.mp4`). Keep section headers in title case. Keep voice peer-to-peer and ROI-focused across all assets.

---

_Last updated: 2026-09-19. Maintained by the BD AI team._
