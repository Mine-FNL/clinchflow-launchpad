"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

interface Props {
  bodyText: string;
  previewHtml: string;
  previewSubject: string;
}

export function StepPreview({ bodyText, previewHtml, previewSubject }: Props) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {showPreview ? "Preview as Jane Doe @ Acme" : "Source body"}
        </p>
        <Button type="button" size="sm" variant="ghost" onClick={() => setShowPreview((v) => !v)}>
          {showPreview ? "Show source" : "Preview email"}
        </Button>
      </div>
      {showPreview ? (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Subject: <span className="font-medium text-foreground">{previewSubject}</span>
          </p>
          <iframe
            title="Email preview"
            srcDoc={previewHtml}
            sandbox=""
            className="h-96 w-full rounded-md border bg-white"
          />
          <p className="text-xs text-muted-foreground">
            Sample contact data is used for the merge tokens. Real recipients see their own first
            name, last name, email, and company.
          </p>
        </div>
      ) : (
        <p className="whitespace-pre-line text-sm text-muted-foreground">{bodyText}</p>
      )}
    </div>
  );
}
