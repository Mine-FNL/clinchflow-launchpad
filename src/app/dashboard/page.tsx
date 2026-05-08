import Link from "next/link";
import { Mail, Squircle, UserRound, Workflow } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const quickStats = [
  { label: "Apps", value: "—", href: "/dashboard/apps", icon: Squircle },
  { label: "Contacts", value: "—", href: "/dashboard/contacts", icon: UserRound },
  { label: "Active campaigns", value: "—", href: "/dashboard/campaigns", icon: Mail },
  { label: "Onboarding flows", value: "—", href: "/dashboard/onboarding", icon: Workflow },
];

export default function DashboardOverviewPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="mt-1 text-muted-foreground">
            Welcome to your launchpad. Configure your first app to start running outreach and
            onboarding.
          </p>
        </div>
        <Link href="/dashboard/apps" className={buttonVariants()}>
          Add app
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {quickStats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="block">
            <Card className="transition-colors hover:border-primary/40">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Get started</CardTitle>
          <CardDescription>
            Three steps to your first outreach + onboarding flow.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                1
              </span>
              <div>
                <p className="font-medium">Register an app</p>
                <p className="text-muted-foreground">
                  Each product you run outreach for lives as an app inside your workspace.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                2
              </span>
              <div>
                <p className="font-medium">Import contacts and launch a campaign</p>
                <p className="text-muted-foreground">
                  Build a sequence, enroll contacts, and watch replies stream in.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                3
              </span>
              <div>
                <p className="font-medium">Hand off to onboarding</p>
                <p className="text-muted-foreground">
                  Converted contacts move into reusable onboarding flows scoped per app.
                </p>
              </div>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
