// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS owns this element; no second engine.
// Timing spec: thumb travel var(--duration-normal) 250ms var(--ease-spring); press squash scale(1.18,0.78) var(--duration-fast) 150ms. Reduced motion: instant state swap, no squash or travel.
"use client";

import { useState } from "react";
import { cn } from "../../../lib/utils";
export const SQUASH_STRETCH_TOGGLE_MOTION = { owner: "css", durationMs: 250, durationToken: "--duration-normal", easingToken: "--ease-spring", spring: { stiffness: 420, damping: 22, mass: 1 }, reducedMotion: "instant state swap" } as const;
export type SquashStretchToggleProps = { label: string; defaultChecked?: boolean; disabled?: boolean; onChange?: (checked: boolean) => void; className?: string };
/** Switch whose thumb squashes on press and stretches through travel, then settles with spring overshoot. */
export function SquashStretchToggle({ label, defaultChecked = false, disabled, onChange, className }: SquashStretchToggleProps) {
  const [checked, setChecked] = useState(defaultChecked);
  const [pressed, setPressed] = useState(false);
  const toggle = () => { const next = !checked; setChecked(next); onChange?.(next); };
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={toggle}
      onPointerDown={() => setPressed(true)} onPointerUp={() => setPressed(false)} onPointerLeave={() => setPressed(false)}
      className={cn("group inline-flex min-h-11 items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className)}>
      <span aria-hidden className={cn("relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-[var(--duration-fast)] motion-reduce:transition-none",
        checked ? "border-primary bg-primary" : "border-border-strong bg-muted group-hover:bg-accent")}>
        <span className="absolute left-0.5 top-1/2 size-5 rounded-full bg-card shadow-sm transition-transform duration-[var(--duration-normal)] ease-[var(--ease-spring)] motion-reduce:transition-none"
          style={{ transform: `translate(${checked ? 20 : 0}px,-50%) scale(${pressed ? "1.18,0.78" : "1,1"})` }} />
      </span>
      <span className="text-sm font-medium text-foreground">{label}</span>
    </button>);
}
export default SquashStretchToggle;
