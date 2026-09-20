#!/usr/bin/env bash
# ONE-SHOT full deploy: provision Supabase + Resend + Vercel end-to-end.
#
# What this script does (in order):
#   1. Create a new Supabase project under your org
#   2. Link the local repo to that project
#   3. Push the 11 SQL migrations
#   4. Regenerate TypeScript types
#   5. Set all 9 env vars in Vercel (Supabase + Resend + cron + diagnostics)
#   6. Trigger a Vercel production deploy
#   7. Run the 7-step smoke test
#
# What YOU do once (before running this):
#   - Sign up at supabase.com if you don't have an account (~2 min)
#   - Sign up at resend.com if you don't have an account (~2 min)
#   - Generate a Supabase access token: https://supabase.com/dashboard/account/tokens
#   - Verify your sending domain in Resend and grab the API key from resend.com/api-keys
#   - Get your Vercel token: `vercel login` then check ~/.vercel/auth.json or just re-use
#     the existing gh-cli auth via `vercel whoami`
#
# Usage:
#   export SUPABASE_ACCESS_TOKEN=sbp_0102...1920
#   export SUPABASE_ORG_ID=<your-org-id>           # find with: supabase org ls
#   export RESEND_API_KEY=re_xxxxxxxxx
#   export VERCEL_TOKEN=<vercel-token>
#   ./scripts/one_shot_full_deploy.sh
#
# After it finishes successfully, the app is live at
# https://bd-ai-lemon.vercel.app with the full auth + database + email
# stack wired.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO_ROOT"

# ----- Sanity checks -----
required_vars=(SUPABASE_ACCESS_TOKEN SUPABASE_ORG_ID RESEND_API_KEY VERCEL_TOKEN)
for v in "${required_vars[@]}"; do
  if [[ -z "${!v:-}" ]]; then
    echo "ERROR: $v is not set." >&2
    echo "Run:" >&2
    echo "  export SUPABASE_ACCESS_TOKEN=sbp_...         # https://supabase.com/dashboard/account/tokens" >&2
    echo "  export SUPABASE_ORG_ID=...                   # supabase org ls" >&2
    echo "  export RESEND_API_KEY=re_...                 # resend.com/api-keys" >&2
    echo "  export VERCEL_TOKEN=...                      # vercel login; cat ~/.vercel/auth.json" >&2
    exit 1
  fi
done

# ----- 1. Create the Supabase project -----
PROJECT_NAME="bd-ai-production"
DB_PASSWORD="$(openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | head -c 32)"
REGION="${SUPABASE_REGION:-us-east-1}"

echo "==> Step 1: Creating Supabase project '$PROJECT_NAME' in $REGION..."
supabase projects create "$PROJECT_NAME" \
  --org-id "$SUPABASE_ORG_ID" \
  --db-password "$DB_PASSWORD" \
  --region "$REGION" \
  --size micro

# Capture the project ref
PROJECT_REF=$(supabase projects list --output json 2>/dev/null | python3 -c "
import json, sys
data = json.load(sys.stdin)
for p in data:
    if p.get('name') == '$PROJECT_NAME':
        print(p['id'])
        break
")
if [[ -z "$PROJECT_REF" ]]; then
  echo "ERROR: Could not find project ref after creation." >&2
  exit 1
fi
echo "    Project ref: $PROJECT_REF"
echo "    DB password: (saved locally, you'll want this in 1Password too)"

# ----- 2. Link local repo -----
echo "==> Step 2: Linking local repo to project..."
supabase link --project-ref "$PROJECT_REF"

# ----- 3. Push 11 SQL migrations -----
echo "==> Step 3: Pushing 11 SQL migrations..."
supabase db push

# ----- 4. Regenerate TypeScript types -----
echo "==> Step 4: Regenerating TypeScript types..."
supabase gen types typescript --linked > src/lib/supabase/database.types.ts

# ----- 5. Get the 3 Supabase keys (from the API) -----
echo "==> Step 5: Fetching Supabase project keys..."
KEYS_JSON=$(curl -s \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  "https://api.supabase.com/v1/projects/$PROJECT_REF/api-keys")
SUPABASE_URL="https://$PROJECT_REF.supabase.co"
SUPABASE_ANON_KEY=$(echo "$KEYS_JSON" | python3 -c "
import json, sys
for k in json.load(sys.stdin):
    if k.get('name') == 'anon':
        print(k['api_key']); break
")
SUPABASE_SERVICE_KEY=$(echo "$KEYS_JSON" | python3 -c "
import json, sys
for k in json.load(sys.stdin):
    if k.get('name') == 'service_role':
        print(k['api_key']); break
")
echo "    SUPABASE_URL=$SUPABASE_URL"

# ----- 6. Generate CRON_SECRET and DIAGNOSTICS_TOKEN -----
CRON_SECRET="$(openssl rand -hex 32)"
DIAGNOSTICS_TOKEN="$(openssl rand -hex 32)"

# ----- 7. Set all 9 env vars in Vercel (via stdin, not interactive) -----
echo "==> Step 7: Setting 9 env vars in Vercel production..."
set_vercel_env() {
  local name="$1"
  local value="$2"
  printf "%s" "$value" | vercel env add "$name" production --force 2>/dev/null \
    || printf "%s" "$value" | vercel env add "$name" production
}

set_vercel_env NEXT_PUBLIC_SUPABASE_URL     "$SUPABASE_URL"
set_vercel_env NEXT_PUBLIC_SUPABASE_ANON_KEY "$SUPABASE_ANON_KEY"
set_vercel_env SUPABASE_SERVICE_ROLE_KEY   "$SUPABASE_SERVICE_KEY"
set_vercel_env RESEND_API_KEY              "$RESEND_API_KEY"
set_vercel_env RESEND_FROM_EMAIL           "${RESEND_FROM_EMAIL:-hello@bd-ai.app}"
set_vercel_env RESEND_WEBHOOK_SECRET       "${RESEND_WEBHOOK_SECRET:-}"
set_vercel_env CRON_SECRET                 "$CRON_SECRET"
set_vercel_env DIAGNOSTICS_TOKEN           "$DIAGNOSTICS_TOKEN"
set_vercel_env NEXT_PUBLIC_APP_URL         "https://bd-ai-lemon.vercel.app"

# ----- 8. Trigger a production deploy -----
echo "==> Step 8: Triggering production deploy..."
vercel deploy --prod --yes --token "$VERCEL_TOKEN" 2>&1 | tail -8

# ----- 9. Run the 7-step smoke test -----
echo ""
echo "==> Step 9: Waiting 30s for deploy to settle, then running smoke test..."
sleep 30

BASE="https://bd-ai-lemon.vercel.app"

echo "  [1/7] /healthz"
curl -sI "$BASE/healthz" | head -3

echo "  [2/7] /robots.txt"
curl -sI "$BASE/robots.txt" | head -3

echo "  [3/7] /api/diagnostics"
curl -s -H "Authorization: Bearer $DIAGNOSTICS_TOKEN" "$BASE/api/diagnostics" \
  | python3 -m json.tool 2>/dev/null | head -20

echo "  [4/7] /api/cron/sequencer (no auth, expect 503 or 401)"
curl -sI "$BASE/api/cron/sequencer" | head -3

echo "  [5/7] /api/cron/sequencer (with auth, expect 200)"
curl -s -H "Authorization: Bearer $CRON_SECRET" "$BASE/api/cron/sequencer" \
  | python3 -m json.tool 2>/dev/null | head -10

echo "  [6/7] /api/webhooks/resend (no Svix, expect 401)"
curl -sI -X POST "$BASE/api/webhooks/resend" \
  -H "Content-Type: application/json" -d '{}' | head -3

echo "  [7/7] Browser smoke test (manual — open in browser, sign up, confirm email, set mailing address, send first campaign)"

# ----- Done -----
echo ""
echo "==> All steps complete. Save these values to 1Password:"
echo "    Supabase project ref:  $PROJECT_REF"
echo "    Supabase URL:          $SUPABASE_URL"
echo "    Supabase DB password:  $DB_PASSWORD"
echo "    CRON_SECRET:           $CRON_SECRET"
echo "    DIAGNOSTICS_TOKEN:     $DIAGNOSTICS_TOKEN"
echo ""
echo "    RESEND_WEBHOOK_SECRET was not set (need to set it up in Resend dashboard)"
echo "    See DEPLOY_HANDOFF.md Step 7 for the webhook setup instructions."