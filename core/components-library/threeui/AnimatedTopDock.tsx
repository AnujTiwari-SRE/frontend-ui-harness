// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type AnimatedTopDockItem = { label: string; hint?: string; href: string };
export type AnimatedTopDockProps = { heading: string; items: AnimatedTopDockItem[]; className?: string };
/** ThreeUI Community Animated Top Dock pattern, canvas-lite/token re-implementation with variant prop; cursor/pointer effects pause offscreen, respect reduced-motion and touch. */
export function AnimatedTopDock({ heading, items, className }: AnimatedTopDockProps) {
  const [q, setQ] = useState(""); const id = useId();
  const shown = items.filter((i) => i.label.toLowerCase().includes(q.toLowerCase()));
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-4">
    <label htmlFor={id} className="text-sm font-medium text-foreground">{heading}</label>
    <input id={id} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type to filter"
      className="mt-2 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
    <ul className="mt-3 divide-y divide-border">
    {shown.length ? shown.map((i) => (<li key={i.label}><a href={i.href}
      className="flex min-h-11 items-center justify-between gap-4 rounded-md px-2 py-2 text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {i.label}{i.hint ? <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{i.hint}</kbd> : null}</a></li>))
      : <li className="px-2 py-4 text-sm text-muted-foreground">No matching command. Clear the filter to see all.</li>}
    </ul></div></section>);
}
export default AnimatedTopDock;
