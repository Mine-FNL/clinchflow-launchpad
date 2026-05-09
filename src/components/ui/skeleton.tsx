import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Tiny placeholder block. Used in `loading.tsx` files so Next can stream
 * a layout-shaped fallback while the data-heavy server component resolves.
 * No animation library — just an opacity pulse via Tailwind's animate-pulse.
 */
export const Skeleton = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("animate-pulse rounded-md bg-muted/70", className)} {...props} />
  ),
);
Skeleton.displayName = "Skeleton";
