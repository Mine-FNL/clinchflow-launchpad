import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/env";

interface CookieToSet {
  name: string;
  value: string;
  options?: CookieOptions;
}

export async function createClient() {
  const cookieStore = await cookies();

  // Use the fail-fast env helpers — they throw with a clear "Missing
  // required environment variable: …" message instead of the cryptic
  // "Invalid URL" / "supabaseUrl is required" you'd otherwise get from
  // @supabase/ssr when the var is unset in production.
  return createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies — proxy refreshes the session instead.
        }
      },
    },
  });
}
