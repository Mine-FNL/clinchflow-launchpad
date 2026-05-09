"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getCurrentOrg } from "@/lib/supabase/queries";
import { slugify } from "@/lib/slug";

export interface AppActionResult {
  ok: boolean;
  error?: string;
}

export async function createApp(formData: FormData): Promise<AppActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const websiteUrl = String(formData.get("website_url") ?? "").trim();

  if (!name) return { ok: false, error: "Name is required." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const baseSlug = slugify(name) || "app";

  let slug = baseSlug;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const { error } = await supabase.from("apps").insert({
      organization_id: org.id,
      name,
      slug,
      description: description || null,
      website_url: websiteUrl || null,
    });

    if (!error) {
      revalidatePath("/dashboard/apps");
      revalidatePath("/dashboard");
      return { ok: true };
    }

    // 23505 is Postgres unique violation. On a slug clash, retry with a suffix.
    if (error.code === "23505") {
      slug = `${baseSlug}-${Math.random().toString(36).slice(2, 8)}`;
      continue;
    }

    return { ok: false, error: error.message };
  }

  return { ok: false, error: "Couldn't generate a unique slug." };
}

export async function deleteApp(formData: FormData): Promise<AppActionResult> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Missing app id." };

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { error } = await supabase.from("apps").delete().eq("id", id).eq("organization_id", org.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/apps");
  revalidatePath("/dashboard");
  return { ok: true };
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export async function updateApp(formData: FormData): Promise<AppActionResult> {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const websiteUrl = String(formData.get("website_url") ?? "").trim();
  const logoUrl = String(formData.get("logo_url") ?? "").trim();

  if (!id) return { ok: false, error: "Missing app id." };
  if (!name) return { ok: false, error: "Name is required." };
  if (websiteUrl && !isHttpUrl(websiteUrl)) {
    return { ok: false, error: "Website URL must start with http(s)://." };
  }
  if (logoUrl && !isHttpUrl(logoUrl)) {
    return { ok: false, error: "Logo URL must start with http(s)://." };
  }

  const org = await getCurrentOrg();
  if (!org) return { ok: false, error: "No workspace found." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("apps")
    .update({
      name,
      description: description || null,
      website_url: websiteUrl || null,
      logo_url: logoUrl || null,
    })
    .eq("id", id)
    .eq("organization_id", org.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/apps");
  revalidatePath("/dashboard");
  return { ok: true };
}
