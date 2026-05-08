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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground">{children}</body>
    </html>
  );
}
