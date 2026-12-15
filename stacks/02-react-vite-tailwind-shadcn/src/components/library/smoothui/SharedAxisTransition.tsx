// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type SharedAxisTransitionItem = { label: string; detail?: string; meta?: string; href?: string };
export type SharedAxisTransitionProps = {
  heading: string;
  description?: string;
  items: SharedAxisTransitionItem[];
  variant?: "shared-axis-x" | "shared-axis-y" | "shared-axis-z" | "short-slide-down" | "short-slide-right" | "spring-scale-in" | "stagger-from-center" | "stagger-from-edges" | "line-by-line-slide" | "micro-scale-fade" | "scale-down-fade" | "focus-blur-resolve" | "fluid-hover-highlight";
  className?: string;
};
/** Shared-axis transition surface between panels. */
export function SharedAxisTransition({ heading, description, items, variant, className }: SharedAxisTransitionProps) {
  const [active, setActive] = useState(false);
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className={cn("relative mt-8 overflow-hidden rounded-xl border border-border bg-surface p-6 transition-colors duration-500 motion-reduce:transition-none", active && "bg-primary-subtle")}>
      <div aria-hidden className={cn("pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary opacity-20 blur-3xl transition-transform duration-700 motion-reduce:transition-none", active && "translate-x-[-2rem] translate-y-8 scale-125")} />
      <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-chart-2 opacity-20 blur-3xl" />
      <div className="relative grid gap-4 sm:grid-cols-3">
        {items.map((it) => (<div key={it.label} className="rounded-lg border border-border bg-card p-4">
          <p className="font-semibold text-foreground">{it.label}</p>
          {it.detail ? <p className="mt-1 text-sm text-muted-foreground">{it.detail}</p> : null}</div>))}
      </div></div>
    <button type="button" aria-pressed={active} onClick={() => setActive(!active)} className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{active ? "Settle" : "Transition"}</button>
    </div></section>);
}
export default SharedAxisTransition;
