// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type MorphingDiscoveryBarItem = { label: string; detail?: string; meta?: string; href?: string };
export type MorphingDiscoveryBarProps = {
  heading: string;
  description?: string;
  items: MorphingDiscoveryBarItem[];
  placeholder?: string;
  className?: string;
};
/** Discovery bar expanding from search into suggested destinations. */
export function MorphingDiscoveryBar({ heading, description, items, placeholder = "Discover", className }: MorphingDiscoveryBarProps) {
  const [q, setQ] = useState(""); const id = useId();
  const shown = items.filter((i) => (i.label + " " + (i.detail ?? "")).toLowerCase().includes(q.toLowerCase()));
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 rounded-xl border border-border bg-card p-4">
      <label htmlFor={id} className="text-sm font-medium text-foreground">{heading}</label>
      <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="mt-2 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      <ul className="mt-3 divide-y divide-border">
        {shown.length ? shown.map((it) => (<li key={it.label}>{it.href
          ? <a href={it.href} className="flex min-h-11 items-center justify-between gap-4 rounded-md px-2 py-2 text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{it.label}{it.meta ? <span className="text-xs text-muted-foreground">{it.meta}</span> : null}</a>
          : <p className="flex min-h-11 items-center justify-between gap-4 px-2 py-2 text-foreground">{it.label}{it.meta ? <span className="text-xs text-muted-foreground">{it.meta}</span> : null}</p>}</li>))
        : <li className="px-2 py-4 text-sm text-muted-foreground">No matches. Clear the search to see everything.</li>}
      </ul></div>
    </div></section>);
}
export default MorphingDiscoveryBar;
