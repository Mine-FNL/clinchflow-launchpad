import type { MetadataRoute } from "next";

import { getAppUrl } from "@/lib/env";

// Tells well-behaved crawlers where they can and can't go.
//   - Allow everything under / so legitimate pages stay indexable.
//   - Disallow the auth + dashboard + onboarding-viewer + unsubscribe +
//     invite + API + diagnostics paths. These either require a session, a
//     secret token, or are infrastructure — none of which should land in a
//     search index.
export default function robots(): MetadataRoute.Robots {
  const baseUrl = getAppUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: [
          "/login",
          "/signup",
          "/forgot-password",
          "/reset-password",
          "/auth/",
          "/dashboard",
          "/dashboard/",
          "/o/",
          "/u/",
          "/invite/",
          "/api/",
          "/healthz",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
