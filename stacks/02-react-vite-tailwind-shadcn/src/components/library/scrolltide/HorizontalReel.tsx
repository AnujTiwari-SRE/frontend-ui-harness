// Scrolltide MIT pattern, re-implemented token-only (github.com/scrolltide/ai-studio-skill patterns; library builds omitted).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type HorizontalReelItem = { title: string; detail: string };
export type HorizontalReelProps = { heading: string; items: HorizontalReelItem[]; className?: string };
/** Scroll-snap reel with buttons and keyboard support. */
export function HorizontalReel({ heading, items, className }: HorizontalReelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * 320,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (<section className={cn("bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-6xl"><div className="flex items-center justify-between gap-4">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>
      <div className="flex gap-2">{([-1, 1] as const).map((d) => (<button key={d} type="button"
        aria-label={d < 0 ? "Scroll back" : "Scroll forward"} onClick={() => scroll(d)}
        className="min-h-11 min-w-11 rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{d < 0 ? "←" : "→"}</button>))}</div></div>
    <div ref={ref} tabIndex={0} aria-label={`${heading} reel`}
      className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
    {items.map((i) => (<article key={i.title} className="w-72 shrink-0 snap-start rounded-xl border border-border bg-card p-5">
      <h3 className="font-semibold text-foreground">{i.title}</h3>
      <p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></article>))}
    </div></div></section>);
}
export default HorizontalReel;
