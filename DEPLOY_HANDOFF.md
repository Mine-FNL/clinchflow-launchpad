# BD AI — Deploy Handoff

Everything is built, tested, and live at **https://bd-ai-lemon.vercel.app**. This document captures what's still needed before the app is fully functional in production (currently every request returns 500 because the Supabase env vars aren't set in Vercel).

## TL;DR

- ✅ Production-ready code shipped to branch `production-readiness` on GitHub
- ✅ Vercel project `bd-ai` linked to the GitHub repo
- ✅ Initial production build succeeded
- ❌ Supabase project — needs to be created and env vars set in Vercel
- ❌ Resend account — needs to be created and sending domain verified
- ❌ Custom domain (optional) — can stay on `bd-ai-lemon.vercel.app`

## Step 1 — Provision Supabase (30 minutes)

1. Go to https://supabase.com/dashboard and create a new project.
   - Name: `bd-ai-production`
   - Database password: generate a strong one, store in 1Password
   - Region: pick the one closest to your Vercel deployment's region
2. From **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server-only)
3. From **Project Settings → Database → Connection string → URI**, copy the connection string for the optional `db:types` regeneration step (not needed for first deploy).
4. Apply the schema:

   ```bash
   # From the project root
   supabase link --project-ref <your-ref>
   supabase db push
   ```

   This applies the 11 migrations in `supabase/migrations/` (initial schema, signup trigger, gtm tokens, compliance, invites, sequencer, etc.).

5. From **Authentication → URL Configuration**, set:
   - Site URL: `https://bd-ai-lemon.vercel.app` (or your custom domain)
   - Redirect URLs: add `https://bd-ai-lemon.vercel.app/auth/callback`
6. (Recommended) Paste the HTML email templates from `supabase/email-templates/` into **Authentication → Email Templates** to brand the confirmation / magic-link / password-reset / email-change emails.
7. (Recommended) Tune the rate limits in **Authentication → Rate Limits** — signup, login, password reset, OTP.

## Step 2 — Provision Resend (15 minutes)

1. Go to https://resend.com and create an account.
2. Add and verify your sending domain (e.g. `mail.bd-ai.app`). DNS records will be provided; add them at your registrar.
3. Create an API key under **API Keys**. Copy it → `RESEND_API_KEY`.
4. Set the verified sender address as `RESEND_FROM_EMAIL` (e.g. `BD AI <hello@bd-ai.app>` or just `hello@bd-ai.app`). If you want a friendly name, set `RESEND_FROM_NAME=BD AI`.
5. Create the outbound webhook:
   - Endpoint URL: `https://bd-ai-lemon.vercel.app/api/webhooks/resend`
   - Events: `email.sent`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained`, `email.delivery_delayed`, `email.failed`
   - Copy the `whsec_…` signing secret → `RESEND_WEBHOOK_SECRET`
6. (Optional, but recommended) Set up Resend Inbound to capture replies:
   - On a domain you own (e.g. `reply.bd-ai.app`), configure the MX records Resend provides
   - Inbound webhook URL: `https://bd-ai-lemon.vercel.app/api/webhooks/resend-inbound`
   - Copy the `whsec_…` secret → `RESEND_INBOUND_WEBHOOK_SECRET`

## Step 3 — Set the remaining env vars in Vercel

In the Vercel dashboard for the `bd-ai` project → **Settings → Environment Variables**, set the following for the **Production** environment:

| Variable                                | Value                                              | Required?        |
| --------------------------------------- | -------------------------------------------------- | ---------------- |
| `NEXT_PUBLIC_SUPABASE_URL`              | from Supabase                                      | **Yes**          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`         | from Supabase                                      | **Yes**          |
| `SUPABASE_SERVICE_ROLE_KEY`             | from Supabase                                      | **Yes**          |
| `RESEND_API_KEY`                        | from Resend                                        | **Yes**          |
| `RESEND_FROM_EMAIL`                     | verified sender                                    | **Yes**          |
| `RESEND_FROM_NAME`                      | `BD AI` (or blank)                                 | No               |
| `RESEND_WEBHOOK_SECRET`                 | `whsec_…`                                          | **Yes**          |
| `RESEND_INBOUND_WEBHOOK_SECRET`         | `whsec_…`                                          | No (recommended) |
| `CRON_SECRET`                           | generate 32+ random chars (`openssl rand -hex 32`) | **Yes**          |
| `DIAGNOSTICS_TOKEN`                     | generate 32+ random chars                          | No (recommended) |
| `NEXT_PUBLIC_APP_URL`                   | `https://bd-ai-lemon.vercel.app`                   | Recommended      |
| `NEXT_PUBLIC_SENTRY_DSN`                | from sentry.io (if using)                          | No               |
| `SENTRY_ENVIRONMENT`                    | `production` (if using Sentry)                     | No               |
| `SENTRY_TRACES_SAMPLE_RATE`             | `0.1` (if using Sentry)                            | No               |
| `NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE` | `0.1` (if using Sentry)                            | No               |

**Important:** `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_WEBHOOK_SECRET`, `RESEND_INBOUND_WEBHOOK_SECRET`, `CRON_SECRET`, and `DIAGNOSTICS_TOKEN` must **NOT** have the `NEXT_PUBLIC_` prefix. They are server-only.

After setting env vars, trigger a redeploy from the Vercel dashboard (or `vercel deploy --prod --yes` from the CLI).

## Step 4 — Verify the deploy

Run these checks after the redeploy:

1. **Health check** — `curl https://bd-ai-lemon.vercel.app/healthz` should return `{"ok":true,...}` with status 200. All security headers (HSTS, X-Frame-Options, CSP, Permissions-Policy, etc.) should be present.
2. **Sign up** — open the site in a browser, create an account. Confirm a confirmation email lands (check spam). Click the link — you should land in `/dashboard`.
3. **Workspace settings** — go to `/dashboard/settings`, set the mailing address and support email. These are required before any campaign send (CAN-SPAM / GDPR).
4. **Diagnostics** — `curl -H "Authorization: Bearer $DIAGNOSTICS_TOKEN" https://bd-ai-lemon.vercel.app/api/diagnostics` should return a JSON with all integration booleans set to `true` and `database.ok: true`.
5. **End-to-end campaign test** — follow the smoke-test walkthrough in the README "Smoke-test" section. Steps 5–8 cover campaigns, onboarding, password reset, and uptime.
6. **Robots + sitemap** — `curl https://bd-ai-lemon.vercel.app/robots.txt` and `.../sitemap.xml` should both return non-500.
7. **Cron** — wait for the next 5-minute tick (or `curl -H "Authorization: Bearer $CRON_SECRET" .../api/cron/sequencer`) to confirm the cron job is running.

## Step 5 — Custom domain (optional)

If you want `bd-ai.app` (or similar) instead of `bd-ai-lemon.vercel.app`:

1. Add the domain in Vercel → **Settings → Domains**.
2. Add the DNS records Vercel shows (typically a CNAME for the apex or an A record).
3. Update the `NEXT_PUBLIC_APP_URL` env var to the custom domain.
4. Update the Supabase Auth Site URL + Redirect URLs to the custom domain.
5. Update the Resend webhook URLs to the custom domain.
6. Update the marketing assets to point to the custom domain.

## Step 6 — Marketing

Once the app is functional, run the marketing distribution sequence in `marketing/README.md`. The full set of deliverables is in `marketing/`.

## What's deliberately not done

- **Stripe billing** — not in the codebase yet. Add before charging.
- **LinkedIn / SMS send providers** — channel abstraction in place; vendor selection pending.
- **Public REST API** — Q1 2027.
- **A/B testing on campaign steps** — schema supports it, UI doesn't.

## Open follow-ups (after launch)

- Replace the in-memory rate-limit store in `src/lib/rate-limit.ts` with Upstash Redis or Vercel KV if you deploy to multiple regions.
- Swap the placeholder `Terms` and `Privacy` pages with policies reviewed by your counsel.
- Add a `/blog` route and post the launch article (the file is ready in `marketing/LAUNCH_ARTICLE.md`).
- Wire the `lib/supabase/database.types.ts` regeneration step (`npm run db:types`) once Supabase is connected — gives you typed clients.

## Need help?

- **Code-level issues:** open an issue on the GitHub repo or DM me in Slack.
- **Supabase / Resend issues:** their dashboards have status pages; check first.
- **Vercel deploy issues:** run `vercel logs <deployment-url>` to see the runtime logs.
