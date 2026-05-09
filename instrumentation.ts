import * as Sentry from "@sentry/nextjs";

// Next 16 calls register() once per runtime (nodejs / edge) on boot. We import
// the matching Sentry config so server / edge errors get reported. The configs
// no-op when NEXT_PUBLIC_SENTRY_DSN is unset.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }
  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

// Capture errors thrown during route rendering / actions so they surface in
// Sentry. Returns void; Sentry handles sending in the background.
export const onRequestError = Sentry.captureRequestError;
