// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type NumberFieldPanelProps = {
  heading: string;
  description?: string;
  label: string;
  unit?: string;
  initial?: number;
  step?: number;
  onChange?: (value: number) => void;
  className?: string;
};
/** Number field with steppers and unit. */
export function NumberFieldPanel({ heading, description, label, unit = "", initial = 0, step = 1, onChange, className }: NumberFieldPanelProps) {
  const [value, setValue] = useState(initial); const id = useId();
  const set = (v: number) => { setValue(v); onChange?.(v); };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <label htmlFor={id} className="mt-4 block text-sm font-medium text-foreground">{label}</label>
    <div className="mt-1 flex gap-2">
      <input id={id} type="number" value={value} step={step} onChange={(e) => set(Number(e.target.value) || 0)}
        className="min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring tabular-nums" />
      <span className="inline-flex min-h-11 items-center text-sm text-muted-foreground">{unit}</span>
      <button type="button" aria-label={`Decrease ${label}`} onClick={() => set(value - step)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">−</button>
      <button type="button" aria-label={`Increase ${label}`} onClick={() => set(value + step)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">+</button>
    </div>
  </div>);
}
export default NumberFieldPanel;
