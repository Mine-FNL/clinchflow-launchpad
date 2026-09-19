import type { MetadataRoute } from "next";

import { getAppUrl } from "@/lib/env";

// Only the public marketing page is indexable. Everything else requires
// either a Supabase session (dashboard, settings), a per-contact secret
// token (/o/[token], /u/[token], /invite/[token]), or is infrastructure
// (the API routes, healthz, diagnostics). Putting those in the sitemap
// would either leak the path shape or invite crawlers into auth-only
// territory.
//
// Add new marketing pages to this list when they ship.
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getAppUrl();
  const now = new Date();
  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
