# Security model

This document captures the security posture of BD AI and the operational
expectations placed on whoever deploys it. It's the source of truth for
what's locked down in code vs. what's a deploy-time decision.

## Reporting a vulnerability

Email security@<your-domain>. Please don't open a public GitHub issue.
We'll acknowledge within two business days and aim to ship a fix within
seven days for high-severity reports.

## In-code controls

### Transport & headers

Every response — including API routes, server actions, and the proxy —
sets these headers via `next.config.ts`:

| Header                      | Value                                             |
| --------------------------- | ------------------------------------------------- |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains`             |
| `X-Frame-Options`           | `DENY`                                            |
| `X-Content-Type-Options`    | `nosniff`                                         |
| `Referrer-Policy`           | `strict-origin-when-cross-origin`                 |
| `Content-Security-Policy`   | strict, with per-request nonce for inline JS      |
| `Permissions-Policy`        | blocks camera / mic / geolocation / payment / USB |
| `X-Powered-By`              | removed (`poweredByHeader: false`)                |

The CSP uses `'strict-dynamic'` so trusted nonces can load additional
scripts (Sentry, Supabase, Vercel Insights) without per-host pinning. To
enable HSTS preload, confirm every subdomain serves HTTPS, then submit at
<https://hstspreload.org>.

### Content-Security-Policy nonce

The proxy (`src/proxy.ts`) mints a fresh CSP nonce on every request,
forwards it via the `x-csp-nonce` request header, and the root layout
(`src/app/layout.tsx`) stamps it on the no-flash theme `<script>`. This
lets us avoid `'unsafe-inline'` in `script-src`. If you add a new inline
script or `<style>` block, pass the nonce from `getCspNonce()` (server)
or read it via the meta tag (client).

### Environment variables

All required env vars throw with a clear "Missing required environment
variable: X" message instead of an obscure SDK error. The pattern is in
`src/lib/env.ts`; tests in `src/lib/env.test.ts` lock the behaviour in.

Required at boot:

- `NEXT_PUBLIC_SUPABASE_URL` (browser + server)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (browser + server)
- `SUPABASE_SERVICE_ROLE_KEY` (server-only, never ship to browser)

Required for production but the app still boots without them (degraded
behaviour):

- `RESEND_API_KEY`, `RESEND_FROM_EMAIL` — outbound email
- `RESEND_WEBHOOK_SECRET` — `/api/webhooks/resend`
- `RESEND_INBOUND_WEBHOOK_SECRET` — `/api/webhooks/resend-inbound`
- `CRON_SECRET` — `/api/cron/sequencer` (returns 503 if unset)
- `DIAGNOSTICS_TOKEN` — `/api/diagnostics` (returns 503 if unset)

### Authentication boundaries

| Endpoint                         | Auth                                         | Notes                                  |
| -------------------------------- | -------------------------------------------- | -------------------------------------- |
| `/dashboard/**`                  | Supabase session via proxy                   | Redirects to `/login` if no user       |
| `/login`, `/signup`              | Public                                       | Redirects to `/dashboard` if logged in |
| `/u/[token]` (unsubscribe)       | Token in URL path                            | Service-role client; token = secret    |
| `/o/[token]` (onboarding viewer) | Token in URL path                            | Service-role client; token = secret    |
| `/invite/[token]`                | Token in URL path                            | Service-role client; token = secret    |
| `/auth/callback`                 | Supabase PKCE code in query                  | Proxy swaps for session cookie         |
| `/api/cron/sequencer`            | `Authorization: Bearer ${CRON_SECRET}`       | 503 if `CRON_SECRET` unset             |
| `/api/webhooks/resend*`          | Svix signature in headers                    | Rejects without `whsec_` prefix        |
| `/api/diagnostics`               | `Authorization: Bearer ${DIAGNOSTICS_TOKEN}` | 503 if token unset                     |
| `/api/contacts/export`           | Supabase session                             | RLS via `organization_members`         |
| `/healthz`                       | Public                                       | Doesn't hit DB to avoid quota burn     |

### Rate limiting

Three layers, listed best-effort first:

1. **App proxy** (`src/proxy.ts`) — sliding-window per-IP for
   `/u/`, `/o/`, `/invite/`, `/auth/callback`. State is in-process; on
   multi-region deploys swap the `Map` in `src/lib/rate-limit.ts` for
   Upstash / Vercel KV — the function signature is shaped for that swap.
2. **Supabase Auth** — signup / login / password-reset / OTP are
   throttled by Supabase. Tune in the dashboard.
3. **Edge / network** — Vercel Firewall or Cloudflare WAF for hard
   limits.

Webhook + cron endpoints don't need app-layer rate limiting because they
require a signed payload or bearer secret.

### Service-role usage

Every `createAdminClient()` call site is gated by either a per-contact
secret token (`/u/`, `/o/`, `/invite/`) or a signed payload / bearer
secret (webhooks, cron, diagnostics). Dashboard actions use the
user-context client (RLS-bound). The pattern is documented inline in
`src/lib/supabase/admin.ts`; deviations from this pattern need a
security review.

## Deploy-time checklist

- [ ] Set every required env var from `.env.example`.
- [ ] `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_WEBHOOK_SECRET`,
      `RESEND_INBOUND_WEBHOOK_SECRET`, and `CRON_SECRET` have NO
      `NEXT_PUBLIC_` prefix.
- [ ] Supabase Auth redirect URLs include `https://<your-domain>/auth/callback`.
- [ ] Resend outbound webhook signed with `whsec_…`; inbound webhook (if
      used) on a separate domain with its own `whsec_…`.
- [ ] `DIAGNOSTICS_TOKEN` is set; smoke-test `/api/diagnostics` with the
      bearer after deploy to confirm env wiring + DB ping.
- [ ] Hit `/healthz` from your uptime monitor.
- [ ] Enable HSTS preload only after every subdomain is HTTPS-capable.
- [ ] If you're behind a CDN: confirm the CDN forwards `X-Forwarded-For`
      correctly so the per-IP rate limiter sees the real client.
- [ ] Subscribe to npm audit / Dependabot and review advisories weekly.

## Threat model (what we don't defend against)

- Insider threats with admin access to Supabase or Resend.
- Compromise of a deployer's laptop (no client-side secrets are at rest,
  but `gh auth` / Vercel / Supabase tokens are).
- Network-layer MITM when HSTS preload is off (browsers will warn).
- DDoS at the network layer (use Vercel Firewall / Cloudflare).
