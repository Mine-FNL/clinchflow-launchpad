import Link from "next/link";
import { ArrowRight, Mail, Rocket, Users, Workflow } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Rocket,
    title: "One launchpad, every app",
    description:
      "Manage outreach and onboarding for every Clinchflow product from a single multi-tenant workspace.",
  },
  {
    icon: Mail,
    title: "Multi-channel sequences",
    description:
      "Email, LinkedIn, and SMS sequences with delays, branching, and reply detection — built for scale.",
  },
  {
    icon: Users,
    title: "Lead-to-customer pipeline",
    description:
      "Cold contacts flow through outreach into onboarding, with status tracked end-to-end on every contact.",
  },
  {
    icon: Workflow,
    title: "Reusable onboarding flows",
    description:
      "Build checklist-style onboarding once, drop it into any app, track progress per contact and per step.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Rocket className="h-5 w-5 text-primary" />
            <span>Clinchflow Launchpad</span>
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
        <section className="container py-24 text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-widest text-primary">
            Outreach + Onboarding
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
            The launchpad for every app you need to grow.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Run cold outreach, capture replies, and hand prospects into onboarding flows — all from
            one workspace, across every product in your suite.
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
        </section>

        <section className="container pb-24">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardHeader>
                  <feature.icon className="mb-2 h-6 w-6 text-primary" />
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            ))}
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
