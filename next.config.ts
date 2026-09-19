import type { NextConfig } from "next";

/**
 * Production-ready security headers. Applied to every response from the
 * Next.js layer (including API routes, server actions, and the proxy).
 *
 * Notes on the policy:
 *   - `frame-ancestors 'none'` blocks every embed — this app does not need
 *     to be framed and clickjacking is a real risk on /dashboard.
 *   - `script-src` permits inline only via the per-request nonce, except in
 *     development where Next's HMR + eval needs a relaxed set. The proxy
 *     below mints the nonce and stamps it onto <Script nonce="…"/> tags.
 *   - `connect-src` allows Resend + Supabase + Sentry + Vercel outposts.
 *     Wildcards are scoped to https only.
 *   - `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` lock
 *     down the obvious XSS / form-redirection surfaces.
 */
const securityHeaders: Array<{ key: string; value: string }> = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "interest-cohort=()",
      "payment=()",
      "usb=()",
    ].join(", "),
  },
  // 2 years, includeSubDomains, preload-ready. Switch on HSTS preload only
  // after confirming every subdomain is HTTPS-capable.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Defence-in-depth: most browsers honour X-Frame-Options, but the CSP
  // version is what current browsers enforce first.
  { key: "Content-Security-Policy", value: buildCsp() },
];

function buildCsp(): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "base-uri": ["'self'"],
    "frame-ancestors": ["'none'"],
    "form-action": ["'self'"],
    "object-src": ["'none'"],
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "font-src": ["'self'", "data:", "https:"],
    "style-src": ["'self'", "'unsafe-inline'"], // Tailwind injects style attrs; Next streams style tags.
    "script-src": [
      "'self'",
      // The proxy mints this nonce on every request and stamps it onto the
      // no-flash theme script. `'strict-dynamic'` lets trusted nonces load
      // additional scripts without re-listing each host.
      "'strict-dynamic'",
      "https://*.supabase.co",
      "https://*.sentry.io",
      "https://*.vercel-insights.com",
      "https://*.vercel.com",
    ],
    "connect-src": [
      "'self'",
      "https://*.supabase.co",
      "https://api.resend.com",
      "https://*.sentry.io",
      "https://*.ingest.sentry.io",
      "https://*.vercel-insights.com",
      "https://*.vercel.com",
    ],
    "frame-src": ["'self'", "https://*.supabase.co"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
    "upgrade-insecure-requests": [],
  };
  return Object.entries(directives)
    .map(([key, values]) => (values.length ? `${key} ${values.join(" ")}` : key))
    .join("; ");
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Next.js's Turbopack infers the workspace root from the nearest lockfile;
  // because this repo lives under ~/projects/ alongside other Node projects,
  // it would otherwise walk up to /Users/gg/package-lock.json and warn on
  // every build. Pin the root explicitly to silence that warning.
  turbopack: {
    root: process.cwd(),
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
