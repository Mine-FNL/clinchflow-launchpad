"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Inbox,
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
import { switchWorkspace } from "@/app/dashboard/switch-workspace-action";

const items = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/apps", label: "Apps", icon: Squircle },
  { href: "/dashboard/contacts", label: "Contacts", icon: UserRound },
  { href: "/dashboard/campaigns", label: "Campaigns", icon: Mail },
  { href: "/dashboard/inbox", label: "Inbox", icon: Inbox },
  { href: "/dashboard/onboarding", label: "Onboarding", icon: Workflow },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

interface MembershipOption {
  id: string;
  name: string;
}

export function DashboardNav({
  userEmail,
  currentOrgId,
  memberships,
}: {
  userEmail: string | null;
  currentOrgId: string | null;
  memberships: MembershipOption[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  function handleSwitch(event: React.ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value;
    if (!next || next === currentOrgId) return;
    const formData = new FormData();
    formData.set("org_id", next);
    startTransition(async () => {
      const result = await switchWorkspace(formData);
      if (!result.ok) {
        alert(result.error ?? "Couldn't switch workspaces.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <aside className="flex w-64 flex-col border-r bg-card">
      <div className="flex h-16 items-center gap-2 border-b px-6 font-semibold">
        <Rocket className="h-5 w-5 text-primary" />
        <span>Launchpad</span>
      </div>

      {memberships.length > 0 ? (
        <div className="border-b px-3 py-3">
          <label
            htmlFor="workspace"
            className="text-[10px] uppercase tracking-widest text-muted-foreground"
          >
            Workspace
          </label>
          <select
            id="workspace"
            value={currentOrgId ?? ""}
            onChange={handleSwitch}
            disabled={pending || memberships.length === 1}
            className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm disabled:opacity-100"
          >
            {memberships.map((membership) => (
              <option key={membership.id} value={membership.id}>
                {membership.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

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
