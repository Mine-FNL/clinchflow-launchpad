import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

import { SettingsForm } from "./settings-form";

export default async function SettingsPage() {
  const org = await getCurrentOrg();
  if (!org) {
    return (
      <p className="text-sm text-muted-foreground">
        No workspace found. Apply the migrations and try again.
      </p>
    );
  }

  const supabase = await createClient();
  const { data: row } = await supabase
    .from("organizations")
    .select("name, mailing_address, support_email")
    .eq("id", org.id)
    .maybeSingle();

  const canEdit = org.role === "owner" || org.role === "admin";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Workspace settings</h1>
        <p className="mt-1 text-muted-foreground">
          Identity, sender details, and the legal footer attached to every outbound email.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>
            {canEdit
              ? "Visible to teammates and used in the email footer for compliance."
              : "Read-only — only owners and admins can change workspace settings."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm
            initialName={row?.name ?? org.name}
            initialMailingAddress={row?.mailing_address ?? ""}
            initialSupportEmail={row?.support_email ?? ""}
            canEdit={canEdit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
