// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type ExtendedToolbarItem = { label: string; detail?: string; meta?: string; href?: string };
export type ExtendedToolbarProps = {
  heading: string;
  description?: string;
  items: ExtendedToolbarItem[];
  onChange?: (selected: string[]) => void;
  className?: string;
};
/** Formatting toolbar with toggleable tools and pressed states. */
export function ExtendedToolbar({ heading, description, items, onChange, className }: ExtendedToolbarProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (label: string) => { const next = picked.includes(label) ? picked.filter((p) => p !== label) : [...picked, label]; setPicked(next); onChange?.(next); };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-border bg-background p-1" role="group" aria-label={heading}>
      {items.map((it) => (<button key={it.label} type="button" aria-pressed={picked.includes(it.label)} onClick={() => toggle(it.label)}
        className={cn("min-h-11 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        picked.includes(it.label) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>{it.label}</button>))}
    </div>
    <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">{picked.length ? picked.join(", ") : "None selected"}</p>
  </div>);
}
export default ExtendedToolbar;
