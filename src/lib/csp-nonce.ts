import { headers } from "next/headers";

/**
 * Reads the per-request CSP nonce that `src/proxy.ts` stamps on every
 * incoming request. Server Components can pass this nonce to <Script
 * nonce={nonce} /> and <style nonce={nonce} /> so the inline theme-boot
 * script doesn't force `'unsafe-inline'` into the Content-Security-Policy.
 *
 * Returns an empty string when no proxy has minted a nonce (e.g. when a
 * page is rendered outside the middleware chain, like in tests).
 */
export async function getCspNonce(): Promise<string> {
  try {
    const h = await headers();
    return h.get("x-csp-nonce") ?? "";
  } catch {
    // `headers()` throws when called from a Client Component. Returning
    // an empty string lets the caller fall back to whatever default is
    // appropriate without crashing the render.
    return "";
  }
}
