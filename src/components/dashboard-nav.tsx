"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Inbox,
  LayoutDashboard,
  Mail,
  Menu,
  Rocket,
  Settings,
  Squircle,
  UserRound,
  Workflow,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/components/toast";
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
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    // Full reload after sign-out so server components re-evaluate the
    // session cookie and don't briefly render the dashboard skeleton.
    router.push("/login");
    router.refresh();
  }

  function handleSwitch(event: React.ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value;
    if (!next || next === currentOrgId) return;
    const formData = new FormData();
    formData.set("org_id", next);
    startTransition(async () => {
      const result = await switchWorkspace(formData);
      if (!result.ok) {
        toast({
          description: result.error ?? "Couldn't switch workspaces.",
          variant: "destructive",
        });
        return;
      }
      router.refresh();
    });
  }

  return (
    <>
      {/* Mobile top bar — visible below md, hidden on desktop. */}
      <header className="flex h-14 items-center justify-between border-b bg-card px-4 md:hidden">
        <div className="flex items-center gap-2 font-semibold">
          <Rocket className="h-5 w-5 text-primary" />
          <span>BD AI</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close navigation" : "Open navigation"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </header>

      {/* Backdrop, only when the drawer is open on mobile. */}
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
          className="fixed inset-0 top-14 z-30 bg-foreground/30 md:hidden"
        />
      ) : null}

      <aside
        className={cn(
          "z-40 flex w-64 flex-col border-r bg-card",
          // Mobile: positioned drawer that slides in from the start edge.
          "fixed inset-y-0 start-0 top-14 transition-transform md:static md:top-0 md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="hidden h-16 items-center gap-2 border-b px-6 font-semibold md:flex">
          <Rocket className="h-5 w-5 text-primary" />
          <span>BD AI</span>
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
                onClick={() => setOpen(false)}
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
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={signOut}>
              Sign out
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
}
