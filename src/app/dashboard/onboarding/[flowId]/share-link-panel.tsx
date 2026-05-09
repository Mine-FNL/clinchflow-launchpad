"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getContactOnboardingUrl } from "../actions";

interface ContactOption {
  id: string;
  label: string;
}

export function ShareLinkPanel({ contacts }: { contacts: ContactOption[] }) {
  const [contactId, setContactId] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleGenerate() {
    if (!contactId) return;
    setError(null);
    setUrl(null);
    startTransition(async () => {
      const result = await getContactOnboardingUrl(contactId);
      if (!result.ok || !result.url) {
        setError(result.error ?? "Couldn't mint link.");
        return;
      }
      setUrl(result.url);
    });
  }

  if (contacts.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Assign contacts to this flow&apos;s app to share onboarding links.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="contact_id">Contact</Label>
        <select
          id="contact_id"
          value={contactId}
          onChange={(event) => setContactId(event.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="" disabled>
            — Pick a contact —
          </option>
          {contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.label}
            </option>
          ))}
        </select>
      </div>
      <Button
        variant="outline"
        className="w-full"
        onClick={handleGenerate}
        disabled={pending || !contactId}
      >
        {pending ? "Minting…" : "Generate link"}
      </Button>
      {url ? (
        <div className="space-y-2">
          <Label>Share this URL</Label>
          <Input readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
        </div>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
