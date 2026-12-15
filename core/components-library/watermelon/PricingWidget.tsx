// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type PricingWidgetProps = {
  heading: string;
  description?: string;
  label: string;
  unit?: string;
  initial?: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
  className?: string;
};
/** Seat-based pricing widget with quantity stepper. */
export function PricingWidget({ heading, description, label, unit = "", initial = 1, min = 0, max = 99, onChange, className }: PricingWidgetProps) {
  const [value, setValue] = useState(initial);
  const set = (v: number) => { const next = Math.min(max, Math.max(min, v)); setValue(next); onChange?.(next); };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 flex items-center justify-between gap-4">
      <p className="font-medium text-foreground">{label}</p>
      <div className="inline-flex items-center gap-1 rounded-full border border-border bg-background p-1">
        <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => set(value - 1)} className="min-h-11 min-w-11 rounded-full text-foreground transition-colors hover:bg-accent disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">−</button>
        <span aria-live="polite" className="min-w-16 text-center font-semibold tabular-nums text-foreground">{value}{unit}</span>
        <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => set(value + 1)} className="min-h-11 min-w-11 rounded-full text-foreground transition-colors hover:bg-accent disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">+</button>
      </div></div>
  </div>);
}
export default PricingWidget;
