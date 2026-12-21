// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS owns this element; no second engine.
// Timing spec: enter var(--duration-normal) 250ms var(--ease-out) translateY(12px)->0; exit var(--duration-fast) 150ms var(--ease-in-out); auto-dismiss 5000ms, pauses on hover/focus. Reduced motion: toast appears and disappears instantly; auto-dismiss timing unchanged.
"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export const TOAST_SLIDE_MOTION = { owner: "css", durationMs: 250, durationToken: "--duration-normal", easingToken: "--ease-out", spring: null, reducedMotion: "instant show/hide" } as const;
export type ToastSlideProps = { message: string; actionLabel?: string; onAction?: () => void; onDismiss: () => void; autoDismissMs?: number; className?: string };
/** Toast slides up into place, pauses its dismiss timer while hovered or focused, and slides back out. */
export function ToastSlide({ message, actionLabel, onAction, onDismiss, autoDismissMs = 5000, className }: ToastSlideProps) {
  const [phase, setPhase] = useState<"enter" | "shown" | "exit">("enter");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismiss = () => { setPhase("exit"); setTimeout(onDismiss, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150); };
  const arm = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(dismiss, autoDismissMs); };
  const pause = () => { if (timer.current) clearTimeout(timer.current); };
  useEffect(() => {
    const raf = requestAnimationFrame(() => setPhase("shown"));
    arm();
    return () => { cancelAnimationFrame(raf); pause(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div role="status" aria-live="polite" onMouseEnter={pause} onMouseLeave={arm} onFocus={pause} onBlur={arm}
      className={cn("flex min-h-11 items-center gap-3 rounded-[var(--radius-card)] border border-border bg-popover px-4 py-3 text-sm text-popover-foreground shadow-lg transition-[transform,opacity] motion-reduce:transition-none",
        phase === "shown" ? "translate-y-0 opacity-100 duration-[var(--duration-normal)] ease-[var(--ease-out)]" : "translate-y-3 opacity-0 duration-[var(--duration-fast)] ease-[var(--ease-in-out)]", className)}>
      <span className="text-pretty">{message}</span>
      {actionLabel ? <button type="button" onClick={onAction}
        className="shrink-0 rounded-[var(--radius-control)] px-2 py-1 font-semibold text-primary transition-colors duration-[var(--duration-instant)] hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{actionLabel}</button> : null}
      <button type="button" aria-label="Dismiss notification" onClick={dismiss}
        className="ml-auto shrink-0 rounded-[var(--radius-control)] px-2 py-1 text-muted-foreground transition-colors duration-[var(--duration-instant)] hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">✕</button>
    </div>);
}
export default ToastSlide;
