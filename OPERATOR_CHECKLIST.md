# BD AI — Operator Checklist

Everything a human operator needs to do to get BD AI live + launched. Two phases:

- **Phase 1 (Deploy, 1 hour):** get the app serving real traffic at https://bd-ai-lemon.vercel.app
- **Phase 2 (Launch, 30 days):** run the marketing playbook in `research/LAUNCH_PLAYBOOK.md`

Every step has: time estimate, what to do, where to do it, what to capture. Hand this file to the operator; have them check off each box as they go.

---

## Phase 1 — Deploy (target: 1 hour)

### Step 1 — Create a Supabase project (15 min)

1. Go to https://supabase.com/dashboard
2. Click "New project"
3. **Name:** `bd-ai-production`
4. **Database password:** generate a strong one (1Password → Password Generator → 32 chars, all symbols). Save to 1Password now — you'll need it again in Step 3.
5. **Region:** pick the one closest to where the Vercel project is deployed (Vercel shows the region in the project settings; default is `iad1` = Washington DC). Supabase has free tier in most regions.
6. Wait ~2 minutes for provisioning. The dashboard will redirect to the project when ready.

**Capture these 3 values — you'll paste them into Vercel in Step 7:**

| Vercel env var                  | Where in Supabase                                                            |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Settings → API → "Project URL"                                               |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Settings → API → "anon public" key                                           |
| `SUPABASE_SERVICE_ROLE_KEY`     | Settings → API → "service_role" key (marked "secret" — don't share publicly) |

### Step 2 — Apply the 11 SQL migrations (2 min)

The app's schema is in 11 SQL files under `supabase/migrations/`. Apply them with the Supabase CLI:

```bash
# One-time: link the local repo to your Supabase project
supabase link --project-ref <your-project-ref>

# Push all migrations
supabase db push

# Regenerate TypeScript types so the app's Supabase client is type-safe
supabase gen types typescript --linked > src/lib/supabase/database.types.ts
```

The `<your-project-ref>` is the slug in your Supabase URL (`https://supabase.com/dashboard/project/<ref>`).

**Alternative:** if you don't want to install the CLI, paste each of the 11 SQL files into the Supabase SQL Editor (in order) manually. Slower but works.

**Verify:** the Supabase dashboard → "Table Editor" should show ~15 tables (organizations, organization_members, contacts, campaigns, campaign_steps, campaign_enrollments, messages, apps, email_events, onboarding_flows, onboarding_steps, onboarding_progress, opt_out_events, invites, etc.).

### Step 3 — Configure Supabase Auth (5 min)

In the Supabase dashboard → **Authentication → URL Configuration**:

- **Site URL:** `https://bd-ai-lemon.vercel.app`
- **Redirect URLs:** add `https://bd-ai-lemon.vercel.app/auth/callback`

This is what makes signup/login redirects land back on the deployed app, not on localhost.

### Step 4 — (Optional but recommended) Paste the branded email templates (10 min)

The repo has 4 branded HTML email templates at `supabase/email-templates/`:

- `confirm-signup.html`
- `magic-link.html`
- `password-reset.html`
- `email-change.html`

For each:

1. In Supabase dashboard → **Authentication → Email Templates**
2. Click the matching tab
3. Paste the HTML into the "Message (HTML)" field
4. Set the Subject line (suggested subjects are in `supabase/email-templates/README.md`)
5. Save

This makes the auth emails look like BD AI, not like generic Supabase.

### Step 5 — (Optional) Tune Supabase Auth rate limits (2 min)

In the Supabase dashboard → **Authentication → Rate Limits**:

- Verify-email: 5 / hour (default is usually fine)
- Password reset: 5 / hour (default is usually fine)
- Sign-in: 30 / hour (raise to 60 if you expect legitimate burst patterns)
- Sign-up: 30 / hour (default is fine)
- Token refresh: 100 / hour (default is fine)

Don't lower these without reason — false positives lock out real users.

### Step 6 — Create a Resend account + verify domain (15 min)

1. Go to https://resend.com and sign up
2. **Add Domain:** Settings → Domains → Add Domain → enter `mail.bd-ai.app` (or whatever you want the sending domain to be)
3. Resend will show you DNS records (typically 3 records: SPF, DKIM, DMARC). Add them at your DNS registrar (Cloudflare / Namecheap / Route 53 / etc.).
4. Wait for Resend to confirm the domain is verified (usually 5-15 min after DNS propagates).

**Alternative for testing:** if you want to ship without a custom domain, use Resend's `onresend.com` testing domain. You can send only to your own verified email — fine for the smoke test, NOT for production.

**Capture:**

| Vercel env var      | Where in Resend                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `RESEND_API_KEY`    | API Keys → Create API Key (give it "Full access" or "Sending access" only — never "Admin") |
| `RESEND_FROM_EMAIL` | A verified address on the domain, e.g. `hello@bd-ai.app` or `BD AI <hello@bd-ai.app>`      |
| `RESEND_FROM_NAME`  | `BD AI` (or your brand name) — optional, defaults to nothing                               |

### Step 7 — Set up Resend outbound webhook (5 min)

This is what makes bounces, complaints, and replies land in the BD AI inbox + pause enrollments.

1. In Resend dashboard → **Webhooks → Add Webhook**
2. **Endpoint URL:** `https://bd-ai-lemon.vercel.app/api/webhooks/resend`
3. **Events to send:** enable ALL of these:
   - `email.sent`
   - `email.delivered`
   - `email.delivered_delay`
   - `email.complained`
   - `email.bounced`
   - `email.opened`
   - `email.clicked`
   - `email.failed`
4. Click "Add"
5. Copy the `whsec_…` signing secret.

**Capture:** `RESEND_WEBHOOK_SECRET` = that `whsec_…` value

### Step 8 — (Optional) Set up Resend Inbound (10 min)

This captures replies to outbound emails. Without it, replies land in the sender's inbox but the contact doesn't get marked `replied` and sequences don't pause.

1. In your DNS registrar, add an MX record pointing to Resend's inbound mail servers (Resend shows you the exact value when you set up a new inbound domain). The subdomain is typically `reply.your-domain.com` or `inbound.your-domain.com`.
2. In Resend dashboard → **Inbound** → set up an inbound domain
3. Configure the inbound webhook:
   - **Endpoint URL:** `https://bd-ai-lemon.vercel.app/api/webhooks/resend-inbound`
   - Copy the `whsec_…` signing secret

**Capture:** `RESEND_INBOUND_WEBHOOK_SECRET` = that `whsec_…` value

If you skip this step, the app still works — replies just won't auto-pause sequences. You can add it later.

### Step 9 — Generate CRON_SECRET and DIAGNOSTICS_TOKEN (2 min)

On your laptop, run:

```bash
openssl rand -hex 32   # run twice, copy each result
```

Each is a 64-character random hex string. Treat them as production secrets — anyone with these can trigger the cron or read the diagnostics endpoint.

**Capture:**

- `CRON_SECRET` = first hex string
- `DIAGNOSTICS_TOKEN` = second hex string

### Step 10 — Set the 9 env vars in Vercel (5 min)

In the Vercel dashboard for the `bd-ai` project → **Settings → Environment Variables**, set these for the **Production** environment:

| Variable                        | Value                            | Required? | Notes                                 |
| ------------------------------- | -------------------------------- | --------- | ------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | from Step 1                      | yes       |                                       |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Step 1                      | yes       |                                       |
| `SUPABASE_SERVICE_ROLE_KEY`     | from Step 1                      | yes       | server-only, no `NEXT_PUBLIC_` prefix |
| `RESEND_API_KEY`                | from Step 6                      | yes       |                                       |
| `RESEND_FROM_EMAIL`             | from Step 6                      | yes       |                                       |
| `RESEND_FROM_NAME`              | `BD AI`                          | no        | optional, defaults to nothing         |
| `RESEND_WEBHOOK_SECRET`         | from Step 7                      | yes       | must be `whsec_…`                     |
| `RESEND_INBOUND_WEBHOOK_SECRET` | from Step 8                      | no        | only if you set up inbound            |
| `CRON_SECRET`                   | from Step 9                      | yes       | bearer secret for the cron job        |
| `DIAGNOSTICS_TOKEN`             | from Step 9                      | no        | bearer for `/api/diagnostics`         |
| `NEXT_PUBLIC_APP_URL`           | `https://bd-ai-lemon.vercel.app` | no        | recommended                           |

**Critical:** `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_WEBHOOK_SECRET`, `RESEND_INBOUND_WEBHOOK_SECRET`, `CRON_SECRET`, and `DIAGNOSTICS_TOKEN` MUST NOT have the `NEXT_PUBLIC_` prefix. They are server-only secrets. The `NEXT_PUBLIC_` vars are inlined into the browser bundle.

### Step 11 — Trigger a redeploy (1 min)

In the Vercel dashboard → Deployments tab → click the three-dot menu on the latest deployment → "Redeploy".

Or from the CLI (faster):

```bash
cd /Users/gg/.minimax-agent/projects/clinchflow-launchpad
vercel deploy --prod --yes
```

The redeploy takes ~30 seconds. The new build will pick up all the env vars.

### Step 12 — Run the smoke test (10 min)

After the redeploy finishes, verify each of these in order. The first failure tells you which env var or service is misconfigured.

```bash
# 1. Health check — must return 200 with all security headers
curl -sI https://bd-ai-lemon.vercel.app/healthz
# Expected: 200 OK, X-Frame-Options: DENY, HSTS, CSP, Permissions-Policy

# 2. Robots + sitemap — must return 200 (depends on NEXT_PUBLIC_APP_URL)
curl -sI https://bd-ai-lemon.vercel.app/robots.txt
curl -sI https://bd-ai-lemon.vercel.app/sitemap.xml
# Expected: 200 OK

# 3. Diagnostics — must return 200 with all integration booleans = true
curl -H "Authorization: Bearer $DIAGNOSTICS_TOKEN" \
  https://bd-ai-lemon.vercel.app/api/diagnostics | python3 -m json.tool
# Expected: 200 OK, all `*_ok: true`, database reachable

# 4. Cron auth — must return 401 without the bearer
curl -sI https://bd-ai-lemon.vercel.app/api/cron/sequencer
# Expected: 401 Unauthorized (or 503 if CRON_SECRET is unset — 503 is OK,
# 401 means the auth gate is working)

# 5. Cron with bearer — must return 200
curl -H "Authorization: Bearer $CRON_SECRET" \
  https://bd-ai-lemon.vercel.app/api/cron/sequencer | python3 -m json.tool
# Expected: 200 OK with a summary (sent, skipped, failed counts)

# 6. Webhook signature — must return 401 without the Svix signature
curl -sI -X POST https://bd-ai-lemon.vercel.app/api/webhooks/resend \
  -H "Content-Type: application/json" -d '{}'
# Expected: 401 Unauthorized

# 7. Browser smoke test — manual
# Open https://bd-ai-lemon.vercel.app in a browser
# - Sign up with your email
# - Confirm the email lands (check spam)
# - Click the confirmation link
# - Land in /dashboard
# - Go to /dashboard/settings, set mailing address + support email
# - Go to /dashboard/contacts, add a contact
# - Go to /dashboard/campaigns, create a 1-step campaign
# - Enroll the contact
# - Wait 5 min, confirm the email goes out
# - Reply to the email
# - Confirm the contact shows as "replied" and the enrollment is paused
```

If any step fails, see the troubleshooting matrix at the bottom of this file.

**Phase 1 done.** The app is live, the auth boundary works, and the cron / webhooks are wired. Time to launch.

---

## Phase 2 — Launch (30 days)

These items are from `research/LAUNCH_PLAYBOOK.md`. The playbook has the day-by-day plan; this checklist is the operator's to-do list for each step.

### Step 13 — Set up analytics (1 hour)

You need a way to measure waitlist signups, workspace creations, campaign launches, and contact imports. Three options, pick one:

**Option A: PostHog (recommended, free up to 1M events/mo)**

- Sign up at https://posthog.com
- Create a project, get the `phc_…` API key
- Install the Next.js snippet: `npm install posthog-js`
- Add the snippet to `src/app/layout.tsx`
- Capture events: `signup`, `workspace_created`, `campaign_launched`, `contact_imported`, `pricing_viewed`

**Option B: Plausible (simple, paid)**

- Sign up at https://plausible.io
- Add the domain
- Add the script tag to `src/app/layout.tsx`
- Custom events require the "custom properties" plan tier

**Option C: GA4 (free, complex)**

- Sign up at https://analytics.google.com
- Create a property
- Add gtag.js to `src/app/layout.tsx`
- Set up custom event tracking

Pick one, ship it, move on. The data matters; the tool doesn't.

### Step 14 — Pick the launch date (5 min)

Tuesday is best for Product Hunt traffic. Pick a Tuesday 3 weeks from now. Put it on the calendar. Communicate it to design partners + waitlist.

### Step 15 — Set up the waitlist landing page (2 hours)

Two paths:

**Path A: Use the existing app as the waitlist** (faster)

- Add a new Supabase table `waitlist` with `email` + `created_at` + `referral_count` + `referred_by`
- Add a new public route `/waitlist` with a single email field
- Capture the email, generate a unique referral token
- Send a confirmation email via Resend

**Path B: Use a third-party form** (simpler)

- Tally.so, Formspark, or even a Google Form
- Pipe the entries into a Supabase table via a Resend inbound webhook or a daily cron
- Track referrals manually via UTM params

Path A is dogfooding (which is on-brand). Path B is faster. Pick based on how much time you have.

**Goal: 200 signups by Day 0.** A "refer 3 friends, get early access" loop helps.

### Step 16 — Pull the prospect list (15 min)

Open `research/PROSPECT_LIST.csv`. The 100 rows have public data + signals but no named decision-makers. To add named contacts:

1. **Apollo.io** (paid, $49/mo) — best for B2B contact enrichment. Search by company → export decision-makers.
2. **LinkedIn Sales Navigator** (paid) — manual but highest quality.
3. **Free alternative:** manually LinkedIn-search each company's "People" tab, look for "VP Sales", "Head of Sales", "RevOps" titles. Write the names into the CSV.

Tag rows as `warm` (you know them), `cold` (don't), and `priority_10` (top targets) in the CSV.

### Step 17 — Send 5 design partner LOIs (Day -11, 1 hour)

From the prospect list, pick the top 5 priority_score=10 companies. For each:

1. **Subject:** "design partner for the open-source Outreach alternative"
2. **Body:** Use `marketing/COLD_EMAIL_TEMPLATES.md` Head of Sales template.
3. **Attach:** 1-page summary of the design partner program (90 days free + 50% off for life + bi-weekly feedback calls).
4. **Goal:** 3 signed LOIs by Day -7.

### Step 18 — Pre-stage the launch assets (Day -4, 2 hours)

For each of these, the file is already written in `marketing/`. Just review + customize:

- `marketing/INVESTOR_ONE_PAGER.md` — fill in real team names, real traction numbers
- `marketing/LAUNCH_ARTICLE.md` — review for tone, customize the "we" voice to match your founder story
- `marketing/TWEET_THREAD.md` — pick the 12-tweet sequence that fits the launch narrative
- `marketing/PRODUCT_HUNT.md` — fill in the launch date in the pre-launch checklist
- `marketing/COLD_EMAIL_TEMPLATES.md` — verify the mailing address, verify `{{first_name}}` + `{{token}}` work
- `marketing/VIDEO_SCRIPT.md` — record the 60-90s video (use a screen recorder + voiceover; do NOT use the AI-generated teaser as a substitute — it's a sample, not the final)

### Step 19 — Launch day (Day 0, 9 AM PT, 4 hours)

Follow the launch checklist in `research/LAUNCH_PLAYBOOK.md` Phase 2 exactly. Key events:

- 9:00 AM PT: Product Hunt + X thread + LinkedIn + Indie Hackers all go live
- 9:00 AM - 10:00 AM: reply to every PH comment, DM 10 power-users personally
- 10:00 AM - 12:00 PM: post the maker's comment, tweet a "surprising metrics" thread
- 12:00 PM - 5:00 PM: reply to remaining comments every 30 min
- 5:00 PM: post the Day 1 wrap tweet

**Don't refresh PH every 5 minutes. Set a 30-min timer.** The launch is a sprint, not a vigil.

### Step 20 — Post-launch follow-up (Day +1 to Day +30)

From the playbook, the highest-leverage post-launch actions:

- **Day +1:** Retro tweet, email PH commenters for design partner slots
- **Day +3:** Submit Show HN (different angle: "we built the open-source Outreach alternative")
- **Day +7:** First SEO article publish (from `research/SEO_KEYWORDS.md`)
- **Day +14:** Second SEO article, submit to 5 OSS directories
- **Day +30:** 30-day retro, 3 paying customers target

---

## Troubleshooting matrix

If a smoke-test step fails, check this table first.

| Failure                                                    | Likely cause                                                          | Fix                                                                                                   |
| ---------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `/healthz` returns 500                                     | `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` not set | Verify the 2 vars in Vercel, redeploy                                                                 |
| `/healthz` returns 200 but `/dashboard` redirects to a 500 | `SUPABASE_SERVICE_ROLE_KEY` not set                                   | Add it, redeploy                                                                                      |
| `/robots.txt` returns 500                                  | `NEXT_PUBLIC_APP_URL` not set or set to localhost                     | Set to `https://bd-ai-lemon.vercel.app`, redeploy                                                     |
| `/api/diagnostics` returns 503                             | `DIAGNOSTICS_TOKEN` not set                                           | Add it, redeploy                                                                                      |
| `/api/diagnostics` returns 200 but `database.ok: false`    | Supabase migrations not applied                                       | Run `supabase db push` (Step 2)                                                                       |
| `/api/cron/sequencer` returns 503                          | `CRON_SECRET` not set                                                 | Add it, redeploy                                                                                      |
| `/api/cron/sequencer` returns 401                          | Bearer header is wrong                                                | Verify the header value matches `CRON_SECRET` exactly, no whitespace                                  |
| `/api/webhooks/resend` returns 401 on real event           | Svix signature is wrong                                               | Verify `RESEND_WEBHOOK_SECRET` matches the `whsec_…` from Resend exactly                              |
| Email doesn't send from a campaign                         | `RESEND_API_KEY` invalid OR `RESEND_FROM_EMAIL` not verified          | Check Resend dashboard for the API key + domain status                                                |
| Reply doesn't pause the enrollment                         | `RESEND_INBOUND_WEBHOOK_SECRET` not set OR inbound not configured     | Either set up inbound (Step 8) or accept the limitation                                               |
| Unsubscribe link goes to 404                               | `next_send_at` race — see `memory/MEMORY.md` claim-first pattern      | Check `src/app/api/cron/sequencer/route.ts` claim logic                                               |
| Supabase Auth signup email doesn't arrive                  | Supabase Auth email template not configured OR SMTP not set up        | Check Supabase dashboard → Authentication → Email Templates; configure SMTP if you want custom sender |

---

## Time budget summary

| Phase            | Steps       | Time                      |
| ---------------- | ----------- | ------------------------- |
| Phase 1 — Deploy | Steps 1-12  | ~1 hour                   |
| Phase 2 — Launch | Steps 13-20 | ~10-20 hours over 30 days |

The deploy is one focused session. The launch is a 30-day rhythm.

---

## What to do when this checklist is done

1. **Star the GitHub repo.** (You have push access; star it from your own account.)
2. **Post the launch tweet.** (12-tweet thread in `marketing/TWEET_THREAD.md`.)
3. **Email founders@bd-ai.app** with the deployed URL + the first day's metrics. The team will help triage any issues from the smoke test.

---

_Maintained by the BD AI team. Last updated 2026-09-19. Hand off to the operator and check back in 1 hour for the deploy; 1 day for the launch._
