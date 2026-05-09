"use client";

import { useEffect, useRef, useState } from "react";

import { Button, type ButtonProps } from "@/components/ui/button";

interface ConfirmButtonProps extends Omit<ButtonProps, "onClick" | "children"> {
  label: string;
  confirmLabel?: string;
  pendingLabel?: string;
  errorLabel?: string;
  onConfirm: () => Promise<{ ok: boolean; error?: string }>;
}

// Two-click destructive button. First click swaps the label to a confirm
// prompt for ~3 seconds; the second click runs the action. Errors are
// surfaced inline rather than via window.alert.
export function ConfirmButton({
  label,
  confirmLabel = "Click again to confirm",
  pendingLabel = "Working…",
  errorLabel,
  onConfirm,
  variant = "ghost",
  size = "sm",
  ...props
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function clearArm() {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setArmed(false);
  }

  async function handleClick() {
    if (pending) return;
    if (!armed) {
      setError(null);
      setArmed(true);
      timeoutRef.current = setTimeout(() => setArmed(false), 3000);
      return;
    }

    clearArm();
    setPending(true);
    try {
      const result = await onConfirm();
      if (!result.ok) {
        setError(result.error ?? errorLabel ?? "Something went wrong.");
      }
    } finally {
      setPending(false);
    }
  }

  const text = pending ? pendingLabel : armed ? confirmLabel : label;

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <Button
        type="button"
        variant={armed ? "destructive" : variant}
        size={size}
        disabled={pending}
        onClick={handleClick}
        {...props}
      >
        {text}
      </Button>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
