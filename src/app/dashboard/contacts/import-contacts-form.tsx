"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { importContactsCsv } from "./actions";

interface AppOption {
  id: string;
  name: string;
}

export function ImportContactsForm({ apps }: { apps: AppOption[] }) {
  const router = useRouter();
  const [csv, setCsv] = useState("");
  const [appId, setAppId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsv(text);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);

    const formData = new FormData();
    formData.set("csv", csv);
    formData.set("app_id", appId);

    startTransition(async () => {
      const result = await importContactsCsv(formData);
      if (!result.ok) {
        setError(result.error ?? "Import failed.");
        return;
      }
      setInfo(
        `Imported ${result.inserted ?? 0} contacts${
          result.skipped ? `, skipped ${result.skipped} rows without an email` : ""
        }.`,
      );
      setCsv("");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="csv-file">Upload a CSV</Label>
        <input
          id="csv-file"
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-xs file:font-medium hover:file:bg-secondary/80"
        />
        <p className="text-xs text-muted-foreground">
          Required column: <code>email</code>. Optional: <code>first_name</code>,{" "}
          <code>last_name</code>, <code>company</code>, <code>title</code>,{" "}
          <code>linkedin_url</code>, <code>phone</code>, <code>source</code>, <code>tags</code>{" "}
          (semicolon-separated).
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="csv">…or paste CSV</Label>
        <textarea
          id="csv"
          value={csv}
          onChange={(event) => setCsv(event.target.value)}
          rows={6}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs"
          placeholder="email,first_name,last_name&#10;jane@example.com,Jane,Doe"
        />
      </div>
      {apps.length > 0 ? (
        <div className="space-y-2">
          <Label htmlFor="import_app_id">Assign to app (optional)</Label>
          <select
            id="import_app_id"
            value={appId}
            onChange={(event) => setAppId(event.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">— No app —</option>
            {apps.map((app) => (
              <option key={app.id} value={app.id}>
                {app.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {info ? (
        <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{info}</p>
      ) : null}
      <Button type="submit" disabled={pending || !csv.trim()} className="w-full">
        {pending ? "Importing…" : "Import"}
      </Button>
    </form>
  );
}
