// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type ScrollableCardStackItem = { label: string; detail?: string; meta?: string; href?: string };
export type ScrollableCardStackProps = {
  heading: string;
  description?: string;
  items: ScrollableCardStackItem[];
  onDecision?: (label: string, choice: string) => void;
  className?: string;
};
/** Card stack advanced one card at a time. */
export function ScrollableCardStack({ heading, description, items, onDecision, className }: ScrollableCardStackProps) {
  const [index, setIndex] = useState(0);
  const decide = (choice: string) => { onDecision?.(items[index]?.label ?? "", choice); setIndex((i) => Math.min(items.length, i + 1)); };
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="relative mt-8 min-h-56">
      {items.slice(index, index + 3).map((it, i) => (<article key={it.label} aria-hidden={i > 0}
        className={cn("absolute inset-x-0 top-0 rounded-xl border border-border bg-card p-6 shadow-sm transition-transform duration-300 motion-reduce:transition-none",
        i === 1 && "translate-y-3 scale-[0.98] opacity-70", i === 2 && "translate-y-6 scale-[0.96] opacity-40")}>
        {it.meta ? <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{it.meta}</p> : null}
        <h3 className="mt-1 text-xl font-semibold text-foreground">{it.label}</h3>
        {it.detail ? <p className="mt-2 text-pretty text-muted-foreground">{it.detail}</p> : null}
      </article>))}
      {index >= items.length ? <p role="status" className="rounded-xl border border-border bg-card p-6 text-muted-foreground">All caught up. <button type="button" onClick={() => setIndex(0)} className="font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Start again</button></p> : null}
    </div>
    {index < items.length ? <div className="mt-4 flex gap-2">
      <button type="button" onClick={() => decide("skip")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Skip</button>
      <button type="button" onClick={() => decide("keep")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Keep idea</button>
    </div> : null}
    </div></section>);
}
export default ScrollableCardStack;
