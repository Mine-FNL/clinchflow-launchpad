import { notFound } from "next/navigation";
import { CheckCircle2, Rocket } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeBrandColor } from "@/lib/brand";

import { UnsubscribeButton } from "./unsubscribe-button";

export const metadata = {
  title: "Unsubscribe",
};

export default async function UnsubscribePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const admin = createAdminClient();

  const { data: contact } = await admin
    .from("contacts")
    .select("id, email, status, organizations(name, brand_color)")
    .eq("onboarding_token", token)
    .maybeSingle();

  if (!contact) notFound();

  const orgRaw = (contact as { organizations?: unknown }).organizations;
  const org = Array.isArray(orgRaw)
    ? (orgRaw[0] as { name?: string; brand_color?: string | null } | undefined)
    : (orgRaw as { name?: string; brand_color?: string | null } | null | undefined);
  const orgName = org?.name ?? "this workspace";
  const accent = normalizeBrandColor(org?.brand_color ?? null);
  const alreadyUnsubscribed = contact.status === "unsubscribed";

  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <header className="border-b bg-background">
        <div
          className="container flex h-16 items-center gap-2 font-semibold"
          style={{ color: accent }}
        >
          <Rocket className="h-5 w-5" style={{ color: accent }} />
          <span>{orgName}</span>
        </div>
      </header>
      <main className="container flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          {alreadyUnsubscribed ? (
            <>
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <CheckCircle2 className="h-6 w-6 text-primary" />
                <CardTitle>You&apos;re unsubscribed</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>
                  {contact.email} won&apos;t receive any more outreach emails from {orgName}.
                </p>
                <p>If this was a mistake, reach out and we&apos;ll restore your subscription.</p>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader>
                <CardTitle>Unsubscribe from {orgName}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p>
                  We&apos;ll stop sending outreach and onboarding emails to{" "}
                  <span className="font-medium text-foreground">{contact.email}</span>.
                </p>
                <UnsubscribeButton token={token} />
                <p className="text-xs">
                  This takes effect immediately. Transactional notices required to operate the
                  service may still be sent.
                </p>
              </CardContent>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
