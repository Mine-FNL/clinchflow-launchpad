import Link from "next/link";
import { UserRound } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { formatDate } from "@/lib/utils";

import { DeleteContactButton } from "./delete-contact-button";
import { ImportContactsForm } from "./import-contacts-form";
import { NewContactForm } from "./new-contact-form";

const PAGE_SIZE = 200;

function escapeIlike(value: string): string {
  // PostgREST passes the string through to LIKE/ILIKE, so we escape the
  // wildcard chars so a query like "j%" doesn't behave surprisingly.
  return value.replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_");
}

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; before?: string }>;
}) {
  const org = await getCurrentOrg();
  if (!org) {
    return (
      <p className="text-sm text-muted-foreground">
        No workspace found. Apply the migrations and try again.
      </p>
    );
  }

  const sp = await searchParams;
  const query = (sp.q ?? "").trim();
  const before = sp.before?.trim() || null;

  const supabase = await createClient();
  let contactQuery = supabase
    .from("contacts")
    .select("id, email, first_name, last_name, company, status, created_at")
    .eq("organization_id", org.id)
    .order("created_at", { ascending: false })
    .limit(PAGE_SIZE);

  if (query) {
    const term = `%${escapeIlike(query)}%`;
    contactQuery = contactQuery.or(
      `email.ilike.${term},first_name.ilike.${term},last_name.ilike.${term},company.ilike.${term}`,
    );
  }
  if (before) {
    contactQuery = contactQuery.lt("created_at", before);
  }

  const [{ data: contacts }, { data: apps }] = await Promise.all([
    contactQuery,
    supabase.from("apps").select("id, name").eq("organization_id", org.id).order("name"),
  ]);

  const appOptions = (apps ?? []).map((a) => ({ id: a.id as string, name: a.name as string }));
  const rows = contacts ?? [];
  const hasMore = rows.length === PAGE_SIZE;
  const lastCreatedAt = hasMore
    ? (rows[rows.length - 1] as { created_at: string }).created_at
    : null;
  const nextHref = lastCreatedAt
    ? `/dashboard/contacts?${new URLSearchParams({
        ...(query ? { q: query } : {}),
        before: lastCreatedAt,
      }).toString()}`
    : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Contacts</h1>
        <p className="mt-1 text-muted-foreground">
          Leads, prospects, and users moving through outreach into onboarding.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,360px)]">
        <div className="space-y-3">
          <form method="GET" action="/dashboard/contacts" className="flex gap-2">
            <Input
              name="q"
              defaultValue={query}
              placeholder="Search email, name, or company"
              className="flex-1"
            />
            <button
              type="submit"
              className={buttonVariants({ variant: "outline", size: "default" })}
            >
              Search
            </button>
            {query ? (
              <Link
                href="/dashboard/contacts"
                className={buttonVariants({ variant: "ghost", size: "default" })}
              >
                Clear
              </Link>
            ) : null}
          </form>

          {rows.length === 0 ? (
            <EmptyState
              icon={UserRound}
              title={query ? "No matches" : "No contacts yet"}
              description={
                query
                  ? "Nothing matched that query. Try a partial name or company."
                  : "Add a contact, or paste a CSV to import in bulk."
              }
            />
          ) : (
            <>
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
                    {rows.map((c) => (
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
              {nextHref ? (
                <div className="flex justify-center pt-1">
                  <Link
                    href={nextHref}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Load more
                  </Link>
                </div>
              ) : null}
            </>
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
