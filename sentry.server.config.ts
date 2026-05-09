import * as Sentry from "@sentry/nextjs";

// Sentry is a no-op when NEXT_PUBLIC_SENTRY_DSN is unset, so local dev and
// CI builds without a DSN configured don't ship a useless transport.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT ?? process.env.VERCEL_ENV ?? "development",
    tracesSampleRate: Number.parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE ?? "0.1"),
    debug: false,
  });
}
