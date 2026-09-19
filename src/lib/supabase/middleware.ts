import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/env";

interface CookieToSet {
  name: string;
  value: string;
  options?: CookieOptions;
}

export async function updateSession(
  request: NextRequest,
  forwardedHeaders?: Headers,
  cspNonce?: string,
) {
  // Use the headers the proxy stamped when available — they carry the
  // per-request CSP nonce. Falling back to request.headers means callers
  // that go straight to updateSession() (e.g. tests) still work.
  const inboundHeaders = forwardedHeaders ?? request.headers;
  let response = NextResponse.next({ request: { headers: inboundHeaders } });

  // Fail-fast env validation — throws with a clear "Missing required
  // environment variable: …" instead of the cryptic @supabase/ssr error
  // you'd otherwise see at boot.
  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request: { headers: inboundHeaders } });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/signup");
  const isProtected = pathname.startsWith("/dashboard");

  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Forward the nonce downstream so layouts / server components can read
  // it via `headers().get("x-csp-nonce")` and stamp it onto inline scripts.
  if (cspNonce) {
    response.headers.set("x-csp-nonce", cspNonce);
  }

  return response;
}
