import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/env";

// Browser client. Reads the same NEXT_PUBLIC_* vars as the server, but
// runs in userland code instead of a module-load side effect — so we
// validate the env at call time, not at import time. An import-time throw
// would brick every page that just touches a Supabase util transitively
// even when the failing code path isn't hit.
export function createClient() {
  // `getSupabaseUrl()` / `getSupabaseAnonKey()` throw with a clear "Missing
  // required environment variable: …" message; this is exactly what the
  // NEXT_PUBLIC_* vars are checked for at build time, but a deploy that
  // skipped the build-time check (e.g. running the app in a separate
  // container) still gets a useful error.
  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey());
}
