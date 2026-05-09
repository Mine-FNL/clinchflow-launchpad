import { UserRound } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { formatDate } from "@/lib/utils";

import { DeleteContactButton } from "./delete-contact-button";
import { ImportContactsForm } from "./import-contacts-form";
import { NewContactForm } from "./new-contact-form";

export default async function ContactsPage() {
  const org = await getCurrentOrg();
  if (!org) {
    return (
      <p className="text-sm text-muted-foreground">
        No workspace found. Apply the migrations and try again.
      </p>
    );
  }

  const supabase = await createClient();
  const [{ data: contacts }, { data: apps }] = await Promise.all([
    supabase
      .from("contacts")
      .select("id, email, first_name, last_name, company, status, created_at")
      .eq("organization_id", org.id)
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("apps").select("id, name").eq("organization_id", org.id).order("name"),
  ]);

  const appOptions = (apps ?? []).map((a) => ({ id: a.id as string, name: a.name as string }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Contacts</h1>
        <p className="mt-1 text-muted-foreground">
          Leads, prospects, and users moving through outreach into onboarding.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,360px)]">
        <div>
          {!contacts || contacts.length === 0 ? (
            <EmptyState
              icon={UserRound}
              title="No contacts yet"
              description="Add a contact, or paste a CSV to import in bulk."
            />
          ) : (
            <div className="overflow-hidden rounded-lg border bg-card">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Added</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {contacts.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-medium">{c.email ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {[c.first_name, c.last_name].filter(Boolean).join(" ") || "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{c.company ?? "—"}</td>
                      <td className="px-4 py-3 capitalize text-muted-foreground">{c.status}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatDate(c.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <DeleteContactButton contactId={c.id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Add a contact</CardTitle>
            </CardHeader>
            <CardContent>
              <NewContactForm apps={appOptions} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Import from CSV</CardTitle>
            </CardHeader>
            <CardContent>
              <ImportContactsForm apps={appOptions} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
