// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type FrequencySelectorItem = { label: string; detail?: string; meta?: string; href?: string };
export type FrequencySelectorProps = {
  heading: string;
  description?: string;
  items: FrequencySelectorItem[];
  onSelect?: (label: string) => void;
  className?: string;
};
/** Recurrence frequency selector with plain-language summaries. */
export function FrequencySelector({ heading, description, items, onSelect, className }: FrequencySelectorProps) {
  const [selected, setSelected] = useState(items[0]?.label ?? "");
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label={heading}>
      {items.map((it) => (<button key={it.label} type="button" aria-pressed={selected === it.label}
        onClick={() => { setSelected(it.label); onSelect?.(it.label); }}
        className={cn("min-h-11 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected === it.label ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent")}>{it.label}{it.meta ? ` · ${it.meta}` : ""}</button>))}
    </div>
    <p aria-live="polite" className="mt-4 text-sm text-muted-foreground">{items.find((i) => i.label === selected)?.detail ?? ""}</p>
  </div>);
}
export default FrequencySelector;
