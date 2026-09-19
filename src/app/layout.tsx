import type { Metadata } from "next";

import "./globals.css";

import { getCspNonce } from "@/lib/csp-nonce";

export const metadata: Metadata = {
  title: {
    default: "BD AI",
    template: "%s · BD AI",
  },
  description:
    "Embeddable BD AI — outreach + onboarding for every SaaS product you ship. Acquire, convert, and onboard from one multi-tenant workspace.",
};

// Runs before paint: reads the stored preference (or falls back to the
// system signal) and stamps `dark` on <html> so the first frame already
// matches the user's choice. Tailwind's darkMode: ["class"] picks it up.
const NO_FLASH_THEME_SCRIPT = `(() => {
  try {
    const stored = window.localStorage.getItem("bd-ai.theme");
    const theme =
      stored === "light" || stored === "dark"
        ? stored
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    if (theme === "dark") document.documentElement.classList.add("dark");
  } catch (_err) {
    // localStorage / matchMedia can throw in restrictive contexts; fall
    // back to the default (light) theme silently.
  }
})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The proxy mints a fresh nonce per request and stamps it on
  // x-csp-nonce. Tagging the inline script with the nonce means we don't
  // need `'unsafe-inline'` in the script-src directive.
  const nonce = await getCspNonce();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {nonce ? (
          <script nonce={nonce} dangerouslySetInnerHTML={{ __html: NO_FLASH_THEME_SCRIPT }} />
        ) : (
          // No nonce (test / outside the proxy chain) — fall back to the
          // inline script so local dev and snapshots still work. The CSP
          // only blocks inline scripts in deployed environments where a
          // nonce is always present.
          <script dangerouslySetInnerHTML={{ __html: NO_FLASH_THEME_SCRIPT }} />
        )}
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground">{children}</body>
    </html>
  );
}
