// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type OnboardingChecklistItem = { label: string; detail?: string; meta?: string; href?: string };
export type OnboardingChecklistProps = {
  heading: string;
  description?: string;
  items: OnboardingChecklistItem[];
  onChange?: (done: string[]) => void;
  className?: string;
};
/** Onboarding checklist with progress and completable steps. */
export function OnboardingChecklist({ heading, description, items, onChange, className }: OnboardingChecklistProps) {
  const [done, setDone] = useState<string[]>([]); const base = useId();
  const toggle = (label: string) => { const next = done.includes(label) ? done.filter((d) => d !== label) : [...done, label]; setDone(next); onChange?.(next); };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <p className="mt-4 text-sm tabular-nums text-muted-foreground">{done.length} of {items.length} done</p>
    <div role="progressbar" aria-label="Checklist progress" aria-valuenow={items.length ? Math.round((done.length / items.length) * 100) : 0} aria-valuemin={0} aria-valuemax={100}
      className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
      <div className="h-full w-full origin-left bg-primary transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `scaleX(${items.length ? done.length / items.length : 0})` }} /></div>
    <ul className="mt-4 space-y-2">{items.map((it, i) => (<li key={it.label}>
      <label htmlFor={`${base}-${i}`} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 transition-colors hover:bg-accent">
        <input id={`${base}-${i}`} type="checkbox" checked={done.includes(it.label)} onChange={() => toggle(it.label)} className="h-5 w-5 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        <span className={cn("font-medium", done.includes(it.label) ? "text-muted-foreground line-through" : "text-foreground")}>{it.label}</span>
        {it.detail ? <span className="text-sm text-muted-foreground">{it.detail}</span> : null}
      </label></li>))}</ul>
  </div>);
}
export default OnboardingChecklist;
