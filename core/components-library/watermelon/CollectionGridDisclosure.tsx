// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type CollectionGridDisclosureItem = { label: string; detail?: string; meta?: string; href?: string };
export type CollectionGridDisclosureProps = {
  heading: string;
  description?: string;
  items: CollectionGridDisclosureItem[];
  className?: string;
};
/** Collection grid where selecting an item reveals its detail. */
export function CollectionGridDisclosure({ heading, description, items, className }: CollectionGridDisclosureProps) {
  const [active, setActive] = useState(0);
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => (<button key={it.label} type="button" aria-pressed={active === i} onClick={() => setActive(i)}
        className={cn("rounded-xl border bg-card p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active === i ? "border-primary" : "border-border hover:bg-accent")}>
        <span aria-hidden className="flex h-24 items-center justify-center rounded-lg bg-primary-subtle text-2xl font-semibold text-primary">{it.label.slice(0, 1)}</span>
        <span className="mt-3 block font-semibold text-foreground">{it.label}</span>
        {it.detail ? <span className="mt-1 block text-sm text-muted-foreground">{it.detail}</span> : null}
        {it.meta ? <span className="mt-2 block text-xs tabular-nums text-muted-foreground">{it.meta}</span> : null}
      </button>))}
    </div>
    <p aria-live="polite" className="mt-4 text-sm text-muted-foreground">Selected: {items[active]?.label}</p>
    </div></section>);
}
export default CollectionGridDisclosure;
