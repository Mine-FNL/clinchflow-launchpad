# BD AI — Marketing Assets

All launch-day deliverables for BD AI (`https://bd-ai-lemon.vercel.app`, repo `Mine-FNL/clinchflow-launchpad`). Audience: B2B SaaS sales teams. Every deliverable leads with one of four angles (compliance, lead→onboarding, multi-tenant, embeddable) and most cover multiple.

## Files in this directory

| File                              | Format            | Use                                                                                                        |
| --------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------- |
| `INVESTOR_ONE_PAGER.md`           | Markdown source   | Edit + re-render to DOCX                                                                                   |
| `INVESTOR_ONE_PAGER.docx`         | DOCX              | Send to investors                                                                                          |
| `LAUNCH_ARTICLE.md`               | Markdown          | Post to dev.to / Medium / Hashnode / /blog                                                                 |
| `TWEET_THREAD.md`                 | Markdown          | Paste into X / Twitter composer (12 tweets + 5 backup hooks)                                               |
| `PRODUCT_HUNT.md`                 | Markdown          | Paste into PH on launch day (tagline + description + first comment + maker comment + pre-launch checklist) |
| `COLD_EMAIL_TEMPLATES.md`         | Markdown          | 3 personas × 3 emails (initial + follow-up + breakup)                                                      |
| `VIDEO_SCRIPT.md`                 | Markdown          | 60–90s script for the explainer video (operator films)                                                     |
| `HERO_VISUAL.jpg`                 | 2752×1536 PNG     | Landing page hero, social cards, deck cover                                                                |
| `INFOGRAPHIC.jpg`                 | 1792×2400 PNG     | 5-step "How BD AI works" flow for sales decks / blog / LinkedIn carousels                                  |
| `VIDEO_THUMBNAIL.jpg`             | 2752×1536 PNG     | YouTube / X video thumbnail                                                                                |
| `TEASER.mp4`                      | 1366×768 MP4 (6s) | Sample teaser clip — operator extends to 60–90s using VIDEO_SCRIPT.md                                      |
| `scripts/render_investor_docx.py` | Python            | Re-render the investor one-pager from the Markdown source                                                  |

## Suggested distribution sequence

| Day    | Channel                             | Asset                                                 |
| ------ | ----------------------------------- | ----------------------------------------------------- |
| Day -7 | Personal outreach to 20 power-users | `COLD_EMAIL_TEMPLATES.md`                             |
| Day -2 | Wait-list email blast               | `LAUNCH_ARTICLE.md` (preview)                         |
| Day 0  | Product Hunt launch                 | `PRODUCT_HUNT.md` (everything pre-staged)             |
| Day 0  | X / Twitter launch thread           | `TWEET_THREAD.md` + `HERO_VISUAL.jpg` + `TEASER.mp4`  |
| Day 0  | LinkedIn post                       | `LAUNCH_ARTICLE.md` link + `INFOGRAPHIC.jpg` carousel |
| Day 0  | YouTube upload                      | `VIDEO_THUMBNAIL.jpg` + final video (operator edits)  |
| Day 1  | Indie Hackers / Hacker News         | `LAUNCH_ARTICLE.md` link                              |
| Day 3  | First investor outreach             | `INVESTOR_ONE_PAGER.docx`                             |
| Day 7  | Retrospective tweet                 | Stats from launch + top feedback                      |

## Asset checklist (verify before launch)

- [ ] Replace `founders@bd-ai.app` with the real contact email in every file
- [ ] Replace `[Mailing address]` in cold email templates with the real CAN-SPAM address
- [ ] Replace `bd-ai-lemon.vercel.app` with the production URL once a custom domain is wired (or keep the vercel.app URL if launching without a domain)
- [ ] Replace `{{token}}` placeholders in cold email templates with real `onboarding_token` values from your contact DB
- [ ] Verify all team-member names + bios in `INVESTOR_ONE_PAGER.md` (currently placeholders)
- [ ] Verify traction numbers (currently placeholders: "6 design partner LOIs", "18% reply rate", etc.)
- [ ] Set the launch date in `PRODUCT_HUNT.md` (currently blank)
- [ ] Film the full 60–90s video per `VIDEO_SCRIPT.md`

## Re-rendering the investor one-pager

```bash
cd marketing
python3 ../scripts/render_investor_docx.py
# → writes INVESTOR_ONE_PAGER.docx
```

The script uses `python-docx`. Install with `pip install python-docx` if missing.

## Regenerating visuals

The 4 image / video assets were generated with the MiniMax matrix connector. To regenerate or produce variants, use the same prompts as documented in the relevant section of this README.

### HERO_VISUAL.jpg (16:9, 2K)

```
Modern SaaS product hero image. Deep navy-to-purple gradient background
(#0F1F47 to #7C3AED). Center-left: large bold white sans-serif text
reading "Outbound + onboarding, one workspace." Below the text in
smaller white text: "BD AI". Right side: stylized abstract product UI
mockup showing a dashboard with three floating cards (campaign card
showing 5 steps, contact list card with status pills, message thread
card with one reply highlighted in green). Minimal, modern aesthetic
like Linear/Stripe/Vercel marketing imagery. Soft shadows,
glass-morphism cards. No text other than the headline.
```

### INFOGRAPHIC.jpg (3:4, 2K)

```
Clean modern infographic titled "How BD AI works" at the top in bold
sans-serif. White background. Five vertical numbered steps as cards
with rounded corners and soft drop shadows, connected by purple
(#7C3AED) arrows pointing down:
1. "Import contacts" - icon: spreadsheet/CSV icon, subtitle:
   "CSV upload or single-add"
2. "Build a campaign" - icon: email envelope with steps, subtitle:
   "Multi-step sequence + delays"
3. "Launch + send" - icon: rocket, subtitle: "Cron dispatches due
   enrollments"
4. "Reply-aware pause" - icon: pause button with checkmark, subtitle:
   "Replies pause every active enrollment"
5. "Onboard via /o/[token]" - icon: checklist with checkmarks,
   subtitle: "Public progress tracking"
Each step number is large, bold, and purple (#7C3AED). Cards have
subtle grey borders. Modern, clean, SaaS marketing style.
```

### VIDEO_THUMBNAIL.jpg (16:9, 2K)

```
YouTube / X video thumbnail. Dark background (deep navy #0F1F47 to
black gradient). Left side: BD AI logo (purple rocket icon #7C3AED +
BD AI text in white). Right side: large bold white text reading
"Outreach + Userflow = one open-source workspace". A red curved arrow
pointing from "Outreach + Userflow" text toward a highlighted
"one workspace" text. High contrast, eye-catching. Style: tech YouTube
thumbnail. No other text.
```

### TEASER.mp4 (6s, 768P)

```
Cinematic SaaS product teaser. Opens on dark navy background (#0F1F47)
with bold white sans-serif text fading in word-by-word: "We paid
$2,300/month". Then transitions to a stylized abstract product UI
mockup on the right side: a dashboard with three floating
glass-morphism cards showing a campaign pipeline (5 step nodes
connected with arrows: Prospecting, Outreach, Engagement, Follow-up,
Closed), a contact list with status pills, and a message thread with
one reply highlighted. Modern SaaS marketing aesthetic. Soft shadows,
purple (#7C3AED) accents, subtle animation. Camera slowly pushes in.
```

(Submitted as MiniMax-Hailuo-2.3, 6s, 768P, text-to-video.)

## What is NOT in this directory (and where to put it)

- **Final 60–90s explainer video** — needs human screen recordings + voiceover. Use `VIDEO_SCRIPT.md` to brief an editor or shoot it yourself in Descript / CapCut.
- **Real screen captures** for the tweet thread and Product Hunt gallery — capture the live app in a 1440×900 browser window. Save to `marketing/screenshots/`.
- **GA4 / PostHog events** to measure the launch — out of scope for this directory; coordinate with whoever owns growth analytics.

## License

These marketing assets are licensed under the same terms as the BD AI project. Use them for the launch; don't redistribute the DOCX or one-pager as templates without attribution.
