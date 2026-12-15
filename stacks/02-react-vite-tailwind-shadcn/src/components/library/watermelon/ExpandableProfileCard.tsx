// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type ExpandableProfileCardItem = { label: string; detail?: string; meta?: string; href?: string };
export type ExpandableProfileCardProps = {
  heading: string;
  description?: string;
  items: ExpandableProfileCardItem[];
  className?: string;
};
/** Profile cards expanding to role, focus areas and contact route. */
export function ExpandableProfileCard({ heading, description, items, className }: ExpandableProfileCardProps) {
  const [open, setOpen] = useState(0); const base = useId();
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-card">
      {items.map((it, i) => (<div key={it.label}>
        <h3><button type="button" id={`${base}-q${i}`} aria-expanded={open === i} aria-controls={`${base}-a${i}`}
          onClick={() => setOpen(open === i ? -1 : i)}
          className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {it.label}<span aria-hidden className={cn("transition-transform duration-300 motion-reduce:transition-none", open === i && "rotate-45")}>+</span></button></h3>
        {open === i ? <div id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`} className="px-5 pb-5 text-pretty text-muted-foreground">{it.detail}{it.meta ? <p className="mt-2 text-sm">{it.meta}</p> : null}</div> : null}
      </div>))}
    </div>
    </div></section>);
}
export default ExpandableProfileCard;
