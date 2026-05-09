import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /**
   * Label shown on the CTA button. Pair with `actionHref` to make it
   * navigable. If only `actionLabel` is provided, the button is rendered as
   * a placeholder with `aria-disabled` for callers that intentionally want
   * to advertise a feature without wiring an action.
   */
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-card px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {actionLabel && actionHref ? (
        <Link href={actionHref} className={cn(buttonVariants(), "mt-6")}>
          {actionLabel}
        </Link>
      ) : actionLabel ? (
        <span
          className={cn(buttonVariants(), "pointer-events-none mt-6 opacity-50")}
          aria-disabled="true"
        >
          {actionLabel}
        </span>
      ) : null}
    </div>
  );
}
