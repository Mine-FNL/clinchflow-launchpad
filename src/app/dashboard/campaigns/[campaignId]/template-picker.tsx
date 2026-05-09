"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import { CAMPAIGN_TEMPLATES } from "@/lib/campaign-templates";

import { applyCampaignTemplate } from "../actions";

export function TemplatePicker({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  function apply(templateId: string) {
    const formData = new FormData();
    formData.set("campaign_id", campaignId);
    formData.set("template_id", templateId);
    startTransition(async () => {
      const result = await applyCampaignTemplate(formData);
      if (!result.ok) {
        toast({
          description: result.error ?? "Couldn't apply template.",
          variant: "destructive",
        });
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-3 rounded-lg border border-dashed bg-card p-5">
      <div>
        <p className="text-sm font-medium">Start from a template</p>
        <p className="text-xs text-muted-foreground">
          Pick a starting sequence, then edit the copy. Templates are placeholders, not
          off-the-shelf cold emails — read them before launching.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-1">
        {CAMPAIGN_TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => apply(template.id)}
            disabled={pending}
            className="flex flex-col items-start gap-1 rounded-md border bg-background px-4 py-3 text-start transition-colors hover:border-primary/40 disabled:opacity-60"
          >
            <span className="text-sm font-medium">{template.name}</span>
            <span className="text-xs text-muted-foreground">{template.description}</span>
            <span className="mt-1 text-[10px] uppercase tracking-widest text-muted-foreground">
              {template.steps.length} {template.steps.length === 1 ? "step" : "steps"}
            </span>
          </button>
        ))}
      </div>
      <Button type="button" variant="ghost" size="sm" disabled className="text-muted-foreground">
        Or scroll down to add a step manually
      </Button>
    </div>
  );
}
