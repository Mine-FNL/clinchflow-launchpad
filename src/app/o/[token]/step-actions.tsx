"use client";

import { useTransition } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { markStep } from "./actions";

interface Labels {
  markComplete: string;
  markIncomplete: string;
}

interface Props {
  token: string;
  stepId: string;
  state: "pending" | "in_progress" | "completed" | "skipped";
  ctaLabel: string | null;
  ctaUrl: string | null;
  labels?: Labels;
}

const DEFAULTS: Labels = {
  markComplete: "Mark complete",
  markIncomplete: "Mark incomplete",
};

export function StepActions({ token, stepId, state, ctaLabel, ctaUrl, labels }: Props) {
  const [pending, startTransition] = useTransition();
  const l = labels ?? DEFAULTS;

  function update(nextState: "completed" | "pending") {
    const formData = new FormData();
    formData.set("token", token);
    formData.set("step_id", stepId);
    formData.set("state", nextState);
    startTransition(async () => {
      await markStep(formData);
    });
  }

  const isComplete = state === "completed";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {ctaUrl ? (
        <a
          href={ctaUrl}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ size: "sm", variant: "default" })}
        >
          {ctaLabel ?? "Open"}
        </a>
      ) : null}
      <Button
        size="sm"
        variant={isComplete ? "outline" : "secondary"}
        onClick={() => update(isComplete ? "pending" : "completed")}
        disabled={pending}
      >
        {pending ? "…" : isComplete ? l.markIncomplete : l.markComplete}
      </Button>
    </div>
  );
}
