# Contributing to BD AI

Thanks for your interest in BD AI. This document covers how to contribute — both to the application code and to the launch assets.

## Repository structure

This is a single-repository project. The production app, the schema migrations, the marketing assets, and the research outputs all live in one place. The boundary is:

| Directory                                                   | What it is                                                 | Tracked in CI?                              | Deployed?            |
| ----------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------- | -------------------- |
| `src/`                                                      | App code (Next.js, RSC, client)                            | yes                                         | yes (Vercel)         |
| `supabase/`                                                 | Schema migrations + email templates                        | n/a (migrations run via `supabase db push`) | yes (Supabase)       |
| `src/lib/**/*.test.ts`                                      | Unit tests (Vitest)                                        | yes (runs in `npm test`)                    | no                   |
| `scripts/`                                                  | Operational tooling (deploy, docx render)                  | no                                          | no                   |
| `marketing/`                                                | Source content for the launch (markdown, images, video)    | **no**                                      | **no — source only** |
| `research/`                                                 | Competitive teardown, prospect list, SEO brief, PR targets | **no**                                      | **no — source only** |
| `SECURITY.md`, `DEPLOY_HANDOFF.md`, `GO_TO_MARKET_INDEX.md` | Operational docs                                           | no                                          | no                   |

**Important for OSS contributors:** the `marketing/` and `research/` directories are content assets used by the BD AI team to produce the launch. They are **not** part of the deployed application. Pull requests that edit them will be accepted if they fix factual errors, but the CI pipeline doesn't lint or test them.

If you want to contribute a blog post or documentation page that should be deployed, the right place is a new MDX file under `src/app/(blog)/` (or similar — we'll add the blog route when needed).

## How to contribute to the app code

1. **Read the README** for the high-level overview.
2. **Read `SECURITY.md`** for the threat model and auth boundary table.
3. **Read `DEPLOY_HANDOFF.md`** if you're working on env vars, webhooks, or the cron handler.
4. **Open an issue first** for non-trivial changes. The team triages weekly.
5. **Branch from `main`** — name your branch `feature/<short-name>` or `fix/<short-name>`.
6. **Run the full pipeline before pushing:**

   ```bash
   npm run format:check
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```

   All five must pass. CI runs the same five.

7. **One concern per PR.** Don't bundle unrelated refactors.
8. **Tests are required for new logic.** Pure-function helpers in `src/lib/` are easy to unit-test; route handlers and Supabase glue can be tested by integration. We don't gate on 100% coverage but new logic without tests won't merge.

## Coding standards

- **TypeScript strict mode** — no `any`, no `as unknown as X` without a comment.
- **No non-null assertions on env vars.** Use the fail-fast helpers in `src/lib/env.ts` (`getSupabaseUrl()`, etc.).
- **Service-role usage** — only in `src/lib/supabase/admin.ts`. Every other call site must use `createClient()` (user-context, RLS-bound). See `SECURITY.md`.
- **Cron / webhook handlers** — must verify the auth boundary in `src/lib/auth.ts`. No shortcut paths.
- **Email-sending paths** — must read the mailing address from `organizations.mailing_address`, render the compliant footer, and include the per-contact unsubscribe URL.
- **ESLint + Prettier** — CI runs both with `--max-warnings=0`. Run `npm run format` before committing.

## Local development setup

```bash
# 1. Clone
git clone https://github.com/Mine-FNL/clinchflow-launchpad.git
cd clinchflow-launchpad

# 2. Install
npm install

# 3. Set up env vars
cp .env.example .env.local
# Edit .env.local with your local Supabase + Resend credentials.
# (See DEPLOY_HANDOFF.md for which credentials to provision.)

# 4. Run the schema locally
supabase start
supabase db reset

# 5. Start the dev server
npm run dev
```

## Issue labels

- `bug` — confirmed defects in the production code
- `good first issue` — small, well-scoped, no architecture decisions
- `enhancement` — feature requests that have been triaged
- `security` — security-relevant issues; see `SECURITY.md` for the disclosure policy
- `docs` — README, SECURITY.md, inline doc-comments
- `marketing` — content in `marketing/` or `research/` (rare; usually handled by the BD AI team directly)
- `needs-triage` — new issues, awaiting review

## Release process

The team uses Vercel for production deploys from `main`. Every merge to `main` triggers:

1. CI runs the 5-step pipeline (format, lint, typecheck, test, build).
2. Vercel deploys the result to https://bd-ai-lemon.vercel.app.
3. The deploy must pass the post-deploy smoke test (see `DEPLOY_HANDOFF.md` Step 4).

We don't tag releases — Next.js + Vercel deploys are immutable per-PR, and the production URL is the source of truth for "what's live."

## License

By contributing, you agree that your contributions will be licensed under the same license as the project. See the LICENSE file (to be added before public launch).

## Code of conduct

Be kind. Assume good faith. Disagree on the technical merits, not on the person. The team is a 2-person founding crew and we read every issue — but we can't respond to every one. If your issue is critical, mark it `priority: high` and we'll see it faster.

## Questions?

- **For product/positioning questions:** founders@bd-ai.app
- **For security disclosures:** see `SECURITY.md`
- **For everything else:** open a GitHub issue with the appropriate label.
