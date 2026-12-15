// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type ContinuousTabsItem = { label: string; detail?: string; meta?: string; href?: string };
export type ContinuousTabsProps = {
  heading: string;
  description?: string;
  items: ContinuousTabsItem[];
  className?: string;
};
/** Tabs with a continuous indicator track and labelled panels. */
export function ContinuousTabs({ heading, description, items, className }: ContinuousTabsProps) {
  const [active, setActive] = useState(0); const base = useId();
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div role="tablist" aria-label={heading} className="mt-8 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-border bg-card p-1">
      {items.map((it, i) => (<button key={it.label} type="button" role="tab" id={`${base}-t${i}`} aria-selected={active === i} aria-controls={`${base}-p${i}`}
        onClick={() => setActive(i)} className={cn("min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active === i ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>{it.label}</button>))}
    </div>
    {items[active] ? <div role="tabpanel" id={`${base}-p${active}`} aria-labelledby={`${base}-t${active}`} className="mt-6 rounded-xl border border-border bg-card p-5 text-pretty text-muted-foreground">{items[active].detail}{items[active].meta ? <p className="mt-2 text-sm">{items[active].meta}</p> : null}</div> : null}
    </div></section>);
}
export default ContinuousTabs;
