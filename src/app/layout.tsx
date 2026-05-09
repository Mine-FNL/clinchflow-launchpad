import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Clinchflow Launchpad",
    template: "%s · Clinchflow Launchpad",
  },
  description:
    "Centralized outreach and onboarding for the Clinchflow app suite. Acquire leads, run sequences, and onboard customers from one workspace.",
};

// Runs before paint: reads the stored preference (or falls back to the
// system signal) and stamps `dark` on <html> so the first frame already
// matches the user's choice. Tailwind's darkMode: ["class"] picks it up.
const NO_FLASH_THEME_SCRIPT = `(() => {
  try {
    const stored = window.localStorage.getItem("clinchflow.theme");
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground">{children}</body>
    </html>
  );
}
