"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Mail,
  Rocket,
  Settings,
  Squircle,
  UserRound,
  Workflow,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const items = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/apps", label: "Apps", icon: Squircle },
  { href: "/dashboard/contacts", label: "Contacts", icon: UserRound },
  { href: "/dashboard/campaigns", label: "Campaigns", icon: Mail },
  { href: "/dashboard/onboarding", label: "Onboarding", icon: Workflow },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

export function DashboardNav({
  userEmail,
  orgName,
}: {
  userEmail: string | null;
  orgName: string | null;
}) {
  const pathname = usePathname();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  return (
    <aside className="flex w-64 flex-col border-r bg-card">
      <div className="flex h-16 flex-col justify-center gap-0.5 border-b px-6">
        <div className="flex items-center gap-2 font-semibold">
          <Rocket className="h-5 w-5 text-primary" />
          <span>Launchpad</span>
        </div>
        {orgName ? (
          <span className="truncate pl-7 text-xs text-muted-foreground">{orgName}</span>
        ) : null}
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const isActive =
            item.href === "/dashboard" ? pathname === item.href : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t p-3">
        {userEmail ? (
          <p className="truncate px-3 pb-2 text-xs text-muted-foreground">{userEmail}</p>
        ) : null}
        <Button variant="outline" size="sm" className="w-full" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </aside>
  );
}
