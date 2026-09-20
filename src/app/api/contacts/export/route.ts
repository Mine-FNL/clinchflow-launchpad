import { NextResponse } from "next/server";

import { buildCsv } from "@/lib/csv";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

// CSV export of every contact in the caller's current workspace. Used for
// portability ("here's all my data"), GDPR access requests, and offline
// backups. RLS already scopes the underlying select to the caller's org;
// getCurrentOrg() is the source of truth for which org we're exporting from.

export const dynamic = "force-dynamic";

export async function GET() {
  const org = await getCurrentOrg();
  if (!org) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contacts")
    .select(
      "email, first_name, last_name, company, status, tags, created_at, app_id, unsubscribed_at",
    )
    .eq("organization_id", org.id)
    .order("created_at", { ascending: false });

  if (error) {
    // Don't echo the Supabase error to the client — it can leak schema
    // details (column names, table names) that aid attackers. Log
    // server-side via console.error so the dev / Sentry pipeline sees it.
    console.error("[/api/contacts/export] supabase error", error);
    return NextResponse.json({ error: "Failed to load contacts" }, { status: 500 });
  }

  const header = [
    "email",
    "first_name",
    "last_name",
    "company",
    "status",
    "tags",
    "app_id",
    "unsubscribed_at",
    "created_at",
  ];
  const rows = (data ?? []).map((row) => [
    row.email ?? "",
    row.first_name ?? "",
    row.last_name ?? "",
    row.company ?? "",
    row.status ?? "",
    Array.isArray(row.tags) ? row.tags.join(";") : "",
    row.app_id ?? "",
    row.unsubscribed_at ?? "",
    row.created_at ?? "",
  ]);

  const csv = buildCsv(header, rows);
  const stamp = new Date().toISOString().slice(0, 10);
  const filename = `contacts-${stamp}.csv`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
