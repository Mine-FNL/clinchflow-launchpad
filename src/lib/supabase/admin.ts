import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { getSupabaseServiceRoleKey, getSupabaseUrl } from "@/lib/env";

// Server-only client using the service role key. Bypasses RLS — only call
// from trusted code paths (webhooks, the public onboarding viewer that reads
// by token, etc.). Never expose this client to the browser.
export function createAdminClient() {
  return createSupabaseClient(getSupabaseUrl(), getSupabaseServiceRoleKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
