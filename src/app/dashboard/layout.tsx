import { redirect } from "next/navigation";

import { DashboardNav } from "@/components/dashboard-nav";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const org = await getCurrentOrg();

  return (
    <div className="flex min-h-screen">
      <DashboardNav userEmail={user.email ?? null} orgName={org?.name ?? null} />
      <main className="flex-1">
        <div className="container py-8">{children}</div>
      </main>
    </div>
  );
}
