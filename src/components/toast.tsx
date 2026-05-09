"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { cn } from "@/lib/utils";

type ToastVariant = "default" | "destructive";

interface ToastInput {
  title?: string;
  description: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface Toast extends Required<Pick<ToastInput, "description">> {
  id: number;
  title?: string;
  variant: ToastVariant;
  durationMs: number;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((input: ToastInput) => {
    const id = Date.now() + Math.random();
    const next: Toast = {
      id,
      description: input.description,
      title: input.title,
      variant: input.variant ?? "default",
      durationMs: input.durationMs ?? 4000,
    };
    setToasts((prev) => [...prev, next]);
  }, []);

  // Per-toast auto-dismiss timers.
  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) =>
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== t.id));
      }, t.durationMs),
    );
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [toasts]);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 sm:items-end"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto w-full max-w-sm rounded-md border bg-card px-4 py-3 text-sm shadow-lg",
              t.variant === "destructive" && "border-destructive/30 bg-destructive/5",
            )}
            role={t.variant === "destructive" ? "alert" : "status"}
          >
            {t.title ? <p className="font-medium">{t.title}</p> : null}
            <p
              className={cn(
                "text-muted-foreground",
                t.variant === "destructive" && "text-destructive",
              )}
            >
              {t.description}
            </p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Returns a `toast({ description, variant })` callable. Falls back to a
 * no-op outside a provider so module-level imports don't crash. Pair with
 * `ToastProvider` somewhere up the tree (the dashboard layout wires it).
 */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (ctx) return ctx;
  return {
    toast: ({ description, variant }) => {
      // Swallow silently in dev to avoid double-renders during HMR; in prod
      // the provider is mounted so this branch is unreachable.
      if (typeof console !== "undefined") {
        console.warn("[toast] no <ToastProvider> in tree", { variant, description });
      }
    },
  };
}
