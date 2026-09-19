#!/usr/bin/env bash
# One-shot Supabase project setup for BD AI.
#
# Prerequisites:
#   1. Create a Supabase project at https://supabase.com/dashboard
#   2. Copy the project ref (looks like "abcdefghij")
#   3. Set SUPABASE_PROJECT_REF and SUPABASE_DB_PASSWORD env vars
#   4. Have the Supabase CLI installed (brew install supabase/tap/supabase)
#
# What this does:
#   1. Links the local repo to your Supabase project
#   2. Pushes the 11 migrations in supabase/migrations/
#   3. Regenerates the TypeScript types in src/lib/supabase/database.types.ts
#
# What this does NOT do (you do manually after):
#   - Set env vars in Vercel (see DEPLOY_HANDOFF.md)
#   - Configure Auth redirect URLs in Supabase dashboard
#   - Paste email templates in Supabase dashboard (optional but recommended)
#   - Tune Auth rate limits (optional but recommended)
#
# Usage:
#   export SUPABASE_PROJECT_REF=abcdefghij
#   export SUPABASE_DB_PASSWORD='your-strong-password'
#   ./scripts/one_shot_supabase_deploy.sh

set -euo pipefail

# 1. Sanity checks
if [[ -z "${SUPABASE_PROJECT_REF:-}" ]]; then
  echo "ERROR: SUPABASE_PROJECT_REF is not set. Run:" >&2
  echo "  export SUPABASE_PROJECT_REF=your-project-ref" >&2
  exit 1
fi

if [[ -z "${SUPABASE_DB_PASSWORD:-}" ]]; then
  echo "ERROR: SUPABASE_DB_PASSWORD is not set. Run:" >&2
  echo "  export SUPABASE_DB_PASSWORD='your-strong-password'" >&2
  exit 1
fi

if ! command -v supabase &> /dev/null; then
  echo "ERROR: supabase CLI not found. Install with:" >&2
  echo "  brew install supabase/tap/supabase" >&2
  exit 1
fi

# 2. Confirm we're in the project root
if [[ ! -d "supabase/migrations" ]]; then
  echo "ERROR: supabase/migrations directory not found. Run this from the project root." >&2
  exit 1
fi

# 3. Link to the remote project
echo "==> Linking to Supabase project: ${SUPABASE_PROJECT_REF}"
supabase link --project-ref "${SUPABASE_PROJECT_REF}" --password "${SUPABASE_DB_PASSWORD}"

# 4. Push the migrations
echo "==> Pushing 11 migrations to remote database"
supabase db push --password "${SUPABASE_DB_PASSWORD}"

# 5. Regenerate TypeScript types
echo "==> Regenerating TypeScript types"
supabase gen types typescript --linked > src/lib/supabase/database.types.ts

# 6. Confirm
echo ""
echo "==> Done. Verify by running:"
echo "    supabase db remote commit"
echo ""
echo "==> Next steps (from DEPLOY_HANDOFF.md):"
echo "    1. Set the 3 Supabase env vars in Vercel"
echo "    2. Set the 4 Resend env vars in Vercel"
echo "    3. Set CRON_SECRET and DIAGNOSTICS_TOKEN in Vercel"
echo "    4. Configure Auth redirect URLs in Supabase dashboard"
echo "    5. Trigger a redeploy in Vercel"
echo "    6. Run the smoke-test in DEPLOY_HANDOFF.md Step 4"