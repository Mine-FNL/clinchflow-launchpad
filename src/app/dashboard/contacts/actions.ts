"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";

export interface ContactActionResult {
  ok: boolean;
  error?: string;
  inserted?: number;
  skipped?: number;
}

export async function createContact(formData: FormData): Promise<ContactActionResult> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const firstName = String(formData.get("first_name") ?? "").trim();
  const lastName = String(formData.get("last_name") ?? "").trim();
  const company = String(formData.get("company") ?? "").trim();
  const appId = String(formData.get("app_id") ?? "").trim();

  if (!email) return { ok: false, error: "Email is required." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { error } = await supabase.from("contacts").insert({
    organization_id: org.id,
    app_id: appId || null,
    email,
    first_name: firstName || null,
    last_name: lastName || null,
    company: company || null,
  });

  if (error) {
    if (error.code === "23505")
      return { ok: false, error: "A contact with that email already exists." };
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/contacts");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteContact(formData: FormData): Promise<ContactActionResult> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing contact id." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("contacts")
    .delete()
    .eq("id", id)
    .eq("organization_id", org.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/contacts");
  revalidatePath("/dashboard");
  return { ok: true };
}

const CSV_FIELDS = [
  "email",
  "first_name",
  "last_name",
  "company",
  "title",
  "linkedin_url",
  "phone",
  "source",
  "tags",
] as const;

type CsvField = (typeof CSV_FIELDS)[number];

// Minimal CSV parser: handles quoted fields with embedded commas and double-quote escaping.
// Not RFC-4180 perfect, but covers typical exports from Google Sheets, HubSpot, etc.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      current.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      current.push(field);
      rows.push(current);
      current = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || current.length > 0) {
    current.push(field);
    rows.push(current);
  }
  return rows.filter((row) => row.some((cell) => cell.trim() !== ""));
}

export async function importContactsCsv(formData: FormData): Promise<ContactActionResult> {
  const csvText = String(formData.get("csv") ?? "").trim();
  const appId = String(formData.get("app_id") ?? "").trim();
  if (!csvText) return { ok: false, error: "Paste a CSV first." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const rows = parseCsv(csvText);
  if (rows.length === 0) return { ok: false, error: "CSV is empty." };

  const headerRow = rows[0].map((h) => h.trim().toLowerCase());
  const headerIndex = new Map<CsvField, number>();
  CSV_FIELDS.forEach((field) => {
    const idx = headerRow.indexOf(field);
    if (idx >= 0) headerIndex.set(field, idx);
  });

  if (!headerIndex.has("email")) {
    return {
      ok: false,
      error: `CSV must include an "email" column. Recognised columns: ${CSV_FIELDS.join(", ")}.`,
    };
  }

  const records = rows.slice(1).map((row) => {
    const get = (field: CsvField) => {
      const idx = headerIndex.get(field);
      if (idx === undefined) return null;
      const value = (row[idx] ?? "").trim();
      return value === "" ? null : value;
    };
    const email = get("email")?.toLowerCase() ?? null;
    const tagsRaw = get("tags");
    return {
      organization_id: org.id,
      app_id: appId || null,
      email,
      first_name: get("first_name"),
      last_name: get("last_name"),
      company: get("company"),
      title: get("title"),
      linkedin_url: get("linkedin_url"),
      phone: get("phone"),
      source: get("source"),
      tags: tagsRaw
        ? tagsRaw
            .split(/[;|]/)
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
    };
  });

  const valid = records.filter((r) => r.email !== null);
  const skipped = records.length - valid.length;

  if (valid.length === 0) {
    return { ok: false, error: "No rows had an email column.", skipped };
  }

  const supabase = await createClient();
  const { error, count } = await supabase
    .from("contacts")
    .upsert(valid, { onConflict: "organization_id,email", count: "exact" });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/contacts");
  revalidatePath("/dashboard");
  return { ok: true, inserted: count ?? valid.length, skipped };
}
