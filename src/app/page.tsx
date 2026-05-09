import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  Zap,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const workflow = [
  {
    icon: Mail,
    title: "Acquire",
    description:
      "Run cold email campaigns with merge tokens, auto-injected unsubscribe links, and a CAN-SPAM-compliant footer baked into every send.",
  },
  {
    icon: Users,
    title: "Convert",
    description:
      "Replies, opens, clicks, and bounces flow back from Resend in real time and update each contact's status, so you always know who's hot.",
  },
  {
    icon: Workflow,
    title: "Onboard",
    description:
      "Hand converted contacts to a per-app onboarding flow. Share a personal link — no login required — and track step-level progress.",
  },
];

const features = [
  {
    icon: Sparkles,
    title: "One workspace, every app",
    description:
      "Register every product you ship as an app. Contacts, campaigns, and onboarding flows are scoped per app inside one organization.",
  },
  {
    icon: ShieldCheck,
    title: "Compliant by default",
    description:
      "Mailing address required before the first send. Unsubscribed and bounced contacts skipped automatically. Per-contact unsubscribe URL in every email.",
  },
  {
    icon: Zap,
    title: "Real delivery feedback",
    description:
      "Resend webhook ingests delivered / opened / clicked / bounced / complained events. Status flows through to messages and contacts via Postgres trigger.",
  },
  {
    icon: Workflow,
    title: "Public onboarding viewer",
    description:
      "Per-contact /o/[token] URL renders the onboarding checklist with no auth. Drop the link in your in-app welcome screen or first-touch email.",
  },
  {
    icon: Users,
    title: "CSV import",
    description:
      "Header-based CSV upload upserts contacts on (workspace, email) so re-imports never duplicate. Tags, source, company, LinkedIn URL all supported.",
  },
  {
    icon: CheckCircle2,
    title: "Postgres + RLS isolation",
    description:
      "Every tenant table is row-level-secured. Even with the service role key, public surfaces (unsubscribe, onboarding viewer) only read by per-contact token.",
  },
];

const faqs = [
  {
    q: "Do I need to set up email infrastructure?",
    a: "Yes — you'll need a Resend account with a verified domain (free tier works for early sends). The README walks through API key, webhook signing secret, and DNS setup. We don't run a relay on your behalf.",
  },
  {
    q: "What channels are supported today?",
    a: "Email through Resend, with LinkedIn and SMS modeled in the schema and on the roadmap. The campaign sender today is one-shot; multi-step sequencer is the next major feature.",
  },
  {
    q: "How is the onboarding flow embedded in my app?",
    a: "Each contact gets a stable token. Generate a /o/[token] URL from the dashboard and either email it or render it inside your app once the user lands. The viewer is fully public; the token is the secret.",
  },
  {
    q: "Is my contact data isolated from other workspaces?",
    a: "Yes. Every tenant table uses Postgres row-level security. The browser and server clients hit the database with the requesting user's JWT; cross-workspace reads are denied at the row level.",
  },
  {
    q: "How does anti-spam compliance work?",
    a: "You set a workspace mailing address on /dashboard/settings. The campaign sender refuses to send until it's there. Every outbound email then ships with a footer containing your name, address, optional support email, and a per-contact unsubscribe URL.",
  },
  {
    q: "What does it cost?",
    a: "Free during the beta — no credit card. We'll publish pricing once the multi-step sequencer and team invites land.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Rocket className="h-5 w-5 text-primary" />
            <span>Clinchflow</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Sign in
            </Link>
            <Link href="/signup" className={buttonVariants({ size: "sm" })}>
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="container py-24 text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-widest text-primary">
            Outreach + Onboarding
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
            Acquire, convert, and onboard — for every app you ship.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Clinchflow gives a multi-product team one workspace to run cold outreach, see who
            replied, and walk them through a per-app onboarding flow. Compliant by default, wired to
            Postgres + Resend, ready to drop into the apps you already have.
          </p>
          <div className="mt-10 flex items-center justify-center gap-3">
            <Link href="/signup" className={buttonVariants({ size: "lg" })}>
              Start free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Sign in
            </Link>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Free during the beta · No credit card required
          </p>
        </section>

        {/* Social proof slot — replace with real logos */}
        <section className="container -mt-6 pb-16">
          <p className="mb-6 text-center text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Built for the products you already ship
          </p>
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-60">
            <span className="text-sm font-medium">Your app</span>
            <span className="text-sm font-medium">Your second app</span>
            <span className="text-sm font-medium">Your internal tool</span>
            <span className="text-sm font-medium">The next thing you launch</span>
          </div>
        </section>

        {/* Workflow */}
        <section className="border-y bg-muted/30 py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight">The same loop, every product</h2>
              <p className="mt-3 text-muted-foreground">
                Three stages, one funnel, every contact tracked end-to-end.
              </p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {workflow.map((stage, index) => (
                <Card key={stage.title}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {index + 1}
                      </span>
                      <stage.icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="mt-4">{stage.title}</CardTitle>
                    <CardDescription>{stage.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="container py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">What&apos;s actually in the box</h2>
            <p className="mt-3 text-muted-foreground">
              Concrete features, not roadmap items. Everything below works today.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardHeader>
                  <feature.icon className="mb-2 h-6 w-6 text-primary" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {/* Pricing teaser */}
        <section className="border-y bg-muted/30 py-20">
          <div className="container">
            <Card className="mx-auto max-w-3xl border-primary/20">
              <CardHeader className="text-center">
                <p className="text-sm font-medium uppercase tracking-widest text-primary">
                  Beta pricing
                </p>
                <CardTitle className="mt-2 text-3xl">Free while we&apos;re shipping</CardTitle>
                <CardDescription className="mt-2 text-base">
                  No credit card. Bring your own Resend domain. We&apos;ll publish a pricing page
                  once the sequencer and team invites ship.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center pb-8">
                <Link href="/signup" className={buttonVariants({ size: "lg" })}>
                  Create your workspace
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* FAQ */}
        <section className="container py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Frequently asked</h2>
          </div>
          <div className="mx-auto mt-12 max-w-3xl space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-lg border bg-card p-5 transition-colors open:border-primary/40"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">
                  {faq.q}
                  <span className="text-xs text-muted-foreground transition-transform group-open:rotate-180">
                    ▾
                  </span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="container pb-24">
          <div className="rounded-2xl border bg-card px-6 py-16 text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Stop wiring outreach into every new app.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Ship the next product faster. Plug it into your launchpad and let outreach +
              onboarding follow the user, not the codebase.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <Link href="/signup" className={buttonVariants({ size: "lg" })}>
                Start free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground md:flex-row">
          <p>&copy; {new Date().getFullYear()} Clinchflow.</p>
          <nav className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
