import { redirect } from "next/navigation";

import { DashboardNav } from "@/components/dashboard-nav";
import { ToastProvider } from "@/components/toast";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg, listMemberships } from "@/lib/supabase/queries";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [org, memberships] = await Promise.all([getCurrentOrg(), listMemberships()]);

  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col md:flex-row">
        <DashboardNav
          userEmail={user.email ?? null}
          currentOrgId={org?.id ?? null}
          memberships={memberships.map((m) => ({ id: m.id, name: m.name }))}
        />
        <main className="flex-1">
          <div className="container py-8">{children}</div>
        </main>
      </div>
    </ToastProvider>
  );
}
